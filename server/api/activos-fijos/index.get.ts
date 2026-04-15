export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const page = Number(query.page) || 1
  const limit = Number(query.limit) || 20
  const status = query.status as string | undefined

  const where: any = {}
  if (status) where.status = status

  const [assets, total] = await Promise.all([
    prisma.fixedAsset.findMany({
      where,
      include: { account: { select: { id: true, code: true, name: true } } },
      orderBy: { acquisitionDate: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.fixedAsset.count({ where }),
  ])

  return { data: assets, total, page, limit }
})
