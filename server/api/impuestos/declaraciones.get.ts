export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const page = Number(query.page) || 1
  const limit = Number(query.limit) || 20
  const status = query.status as string | undefined

  const where: any = {}
  if (status) where.status = status

  const [declarations, total] = await Promise.all([
    prisma.taxDeclaration.findMany({
      where,
      include: { taxType: true },
      orderBy: { startDate: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.taxDeclaration.count({ where }),
  ])

  return { data: declarations, total, page, limit }
})
