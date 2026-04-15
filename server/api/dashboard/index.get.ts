export default defineEventHandler(async (event) => {
  const userId = event.context.user.id

  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  const [
    accounts,
    monthEntries,
    pendingInvoices,
    recentEntries,
    totalPayments,
  ] = await Promise.all([
    prisma.account.findMany({ include: { category: true } }),
    prisma.journalEntryLine.findMany({
      where: {
        journalEntry: {
          status: 'APROBADO',
          date: { gte: startOfMonth, lte: endOfMonth },
        },
      },
      include: { account: { include: { category: true } } },
    }),
    prisma.invoice.findMany({
      where: { status: { in: ['EMITIDA', 'VENCIDA'] } },
      include: { client: true, provider: true },
      orderBy: { dueDate: 'asc' },
      take: 10,
    }),
    prisma.journalEntry.findMany({
      include: {
        lines: { include: { account: { select: { code: true, name: true } } } },
        createdBy: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.payment.aggregate({
      where: { date: { gte: startOfMonth, lte: endOfMonth }, status: 'COMPLETADO' },
      _sum: { amount: true },
    }),
  ])

  const totalActivos = accounts.filter(a => a.category.name.toLowerCase().includes('activo')).reduce((s, a) => s + a.balance, 0)
  const totalPasivos = accounts.filter(a => a.category.name.toLowerCase().includes('pasivo')).reduce((s, a) => s + a.balance, 0)
  const patrimonio = totalActivos - totalPasivos

  let ingresosMes = 0
  let gastosMes = 0
  for (const line of monthEntries) {
    const cat = line.account.category.name.toLowerCase()
    if (cat.includes('ingreso')) ingresosMes += line.credit - line.debit
    if (cat.includes('gasto') || cat.includes('costo')) gastosMes += line.debit - line.credit
  }

  return {
    kpis: {
      totalActivos,
      totalPasivos,
      patrimonio,
      ingresosMes,
      gastosMes,
      utilidad: ingresosMes - gastosMes,
    },
    pendingInvoices,
    recentEntries,
    totalPayments: totalPayments._sum.amount || 0,
  }
})
