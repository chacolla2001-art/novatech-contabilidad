export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const page = Number(query.page) || 1
  const limit = Number(query.limit) || 20

  const [bankAccounts, total] = await Promise.all([
    prisma.bankAccount.findMany({
      include: { account: { select: { id: true, code: true, name: true } } },
      orderBy: { bankName: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.bankAccount.count(),
  ])

  return { data: bankAccounts, total, page, limit }
})
