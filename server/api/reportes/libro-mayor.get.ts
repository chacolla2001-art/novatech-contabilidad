export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const accountId = query.accountId as string
  const from = query.from as string
  const to = query.to as string

  if (!accountId) throw createError({ statusCode: 400, statusMessage: 'Se requiere accountId' })

  const account = await prisma.account.findUnique({ where: { id: accountId }, include: { category: true } })
  if (!account) throw createError({ statusCode: 404, statusMessage: 'Cuenta no encontrada' })

  const dateFilter: any = {}
  if (from) dateFilter.gte = new Date(from)
  if (to) dateFilter.lte = new Date(to)

  const lines = await prisma.journalEntryLine.findMany({
    where: {
      accountId,
      journalEntry: {
        status: 'APROBADO',
        ...(from || to ? { date: dateFilter } : {}),
      },
    },
    include: {
      journalEntry: { select: { id: true, entryNumber: true, date: true, description: true } },
    },
    orderBy: { journalEntry: { date: 'asc' } },
  })

  let runningBalance = 0
  const movements = lines.map(line => {
    const delta = account.nature === 'DEUDORA'
      ? line.debit - line.credit
      : line.credit - line.debit
    runningBalance += delta
    return {
      ...line,
      saldo: runningBalance,
    }
  })

  return { account, movements, saldoFinal: runningBalance }
})
