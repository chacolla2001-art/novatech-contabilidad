export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const page = Number(query.page) || 1
  const limit = Number(query.limit) || 20
  const type = query.type as string | undefined
  const status = query.status as string | undefined

  const where: any = {}
  if (type) where.type = type
  if (status) where.status = status

  const [invoices, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      include: {
        client: { select: { id: true, name: true, nit: true } },
        provider: { select: { id: true, name: true, nit: true } },
        items: true,
        createdBy: { select: { id: true, name: true } },
      },
      orderBy: { date: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.invoice.count({ where }),
  ])

  return { data: invoices, total, page, limit }
})
