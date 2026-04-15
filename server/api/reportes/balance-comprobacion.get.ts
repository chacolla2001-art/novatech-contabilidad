export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const from = query.from as string
  const to = query.to as string

  const dateFilter: any = {}
  if (from) dateFilter.gte = new Date(from)
  if (to) dateFilter.lte = new Date(to)

  const accounts = await prisma.account.findMany({
    include: { category: true },
    orderBy: { code: 'asc' },
  })

  const lines = await prisma.journalEntryLine.findMany({
    where: {
      journalEntry: {
        status: 'APROBADO',
        ...(from || to ? { date: dateFilter } : {}),
      },
    },
  })

  const accountTotals = new Map<string, { debit: number; credit: number }>()
  for (const line of lines) {
    const cur = accountTotals.get(line.accountId) || { debit: 0, credit: 0 }
    cur.debit += line.debit
    cur.credit += line.credit
    accountTotals.set(line.accountId, cur)
  }

  const rows = accounts.map(acc => {
    const totals = accountTotals.get(acc.id) || { debit: 0, credit: 0 }
    const saldoDeudor = totals.debit > totals.credit ? totals.debit - totals.credit : 0
    const saldoAcreedor = totals.credit > totals.debit ? totals.credit - totals.debit : 0
    return {
      id: acc.id,
      code: acc.code,
      name: acc.name,
      category: acc.category.name,
      debit: totals.debit,
      credit: totals.credit,
      saldoDeudor,
      saldoAcreedor,
    }
  }).filter(r => r.debit > 0 || r.credit > 0)

  const totalDebit = rows.reduce((s, r) => s + r.debit, 0)
  const totalCredit = rows.reduce((s, r) => s + r.credit, 0)
  const totalSaldoDeudor = rows.reduce((s, r) => s + r.saldoDeudor, 0)
  const totalSaldoAcreedor = rows.reduce((s, r) => s + r.saldoAcreedor, 0)

  return {
    periodo: { from, to },
    rows,
    totals: { debit: totalDebit, credit: totalCredit, saldoDeudor: totalSaldoDeudor, saldoAcreedor: totalSaldoAcreedor },
    cuadre: Math.abs(totalDebit - totalCredit) < 0.01,
  }
})
