export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const from = query.from as string
  const to = query.to as string
  const page = Number(query.page) || 1
  const limit = Number(query.limit) || 50

  const where: any = { status: 'APROBADO' }
  if (from || to) {
    where.date = {}
    if (from) where.date.gte = new Date(from)
    if (to) where.date.lte = new Date(to)
  }

  const [entries, total] = await Promise.all([
    prisma.journalEntry.findMany({
      where,
      include: {
        lines: { include: { account: { select: { id: true, code: true, name: true } } } },
        createdBy: { select: { id: true, name: true } },
      },
      orderBy: { date: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.journalEntry.count({ where }),
  ])

  return { data: entries, total, page, limit }
})
