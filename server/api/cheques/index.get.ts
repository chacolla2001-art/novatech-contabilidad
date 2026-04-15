export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const page = Number(query.page) || 1
  const limit = Number(query.limit) || 20
  const status = query.status as string | undefined

  const where: any = {}
  if (status) where.status = status

  const [checks, total] = await Promise.all([
    prisma.check.findMany({
      where,
      include: { checkBook: { include: { bankAccount: { select: { bankName: true } } } } },
      orderBy: { date: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.check.count({ where }),
  ])

  return { data: checks, total, page, limit }
})
