export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const bankAccountId = query.bankAccountId as string | undefined
  const page = Number(query.page) || 1
  const limit = Number(query.limit) || 30

  const where: any = {}
  if (bankAccountId) where.bankAccountId = bankAccountId

  const [transactions, total] = await Promise.all([
    prisma.bankTransaction.findMany({
      where,
      include: { bankAccount: { select: { id: true, bankName: true, accountNumber: true } } },
      orderBy: { date: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.bankTransaction.count({ where }),
  ])

  return { data: transactions, total, page, limit }
})
