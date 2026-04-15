export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const page = Number(query.page) || 1
  const limit = Number(query.limit) || 50
  const search = (query.search as string) || ''
  const categoryId = query.categoryId as string | undefined

  const where: any = {}
  if (search) {
    where.OR = [
      { code: { contains: search, mode: 'insensitive' } },
      { name: { contains: search, mode: 'insensitive' } },
    ]
  }
  if (categoryId) where.categoryId = categoryId

  const [accounts, total] = await Promise.all([
    prisma.account.findMany({
      where,
      include: { category: true, parent: { select: { id: true, code: true, name: true } } },
      orderBy: { code: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.account.count({ where }),
  ])

  return { data: accounts, total, page, limit }
})
