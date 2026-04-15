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
    include: { account: { include: { category: true } } },
  })

  const accountTotals = new Map<string, { debit: number; credit: number }>()
  for (const line of lines) {
    const current = accountTotals.get(line.accountId) || { debit: 0, credit: 0 }
    current.debit += line.debit
    current.credit += line.credit
    accountTotals.set(line.accountId, current)
  }

  const ingresos = accounts
    .filter(a => a.category.name.toLowerCase().includes('ingreso'))
    .map(a => {
      const totals = accountTotals.get(a.id) || { debit: 0, credit: 0 }
      return { ...a, movimiento: totals.credit - totals.debit }
    })

  const gastos = accounts
    .filter(a => a.category.name.toLowerCase().includes('gasto') || a.category.name.toLowerCase().includes('costo'))
    .map(a => {
      const totals = accountTotals.get(a.id) || { debit: 0, credit: 0 }
      return { ...a, movimiento: totals.debit - totals.credit }
    })

  const totalIngresos = ingresos.reduce((s, a) => s + a.movimiento, 0)
  const totalGastos = gastos.reduce((s, a) => s + a.movimiento, 0)

  return {
    periodo: { from, to },
    ingresos: { accounts: ingresos, total: totalIngresos },
    gastos: { accounts: gastos, total: totalGastos },
    utilidad: totalIngresos - totalGastos,
  }
})
