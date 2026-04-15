export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const page = Number(query.page) || 1
  const limit = Number(query.limit) || 20

  const [budgets, total] = await Promise.all([
    prisma.budget.findMany({
      include: {
        fiscalYear: true,
        items: { include: { account: { select: { id: true, code: true, name: true } } } },
        createdBy: { select: { id: true, name: true } },
        approvedBy: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.budget.count(),
  ])

  return { data: budgets, total, page, limit }
})
