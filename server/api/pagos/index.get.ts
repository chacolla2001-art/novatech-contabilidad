export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const page = Number(query.page) || 1
  const limit = Number(query.limit) || 20
  const type = query.type as string | undefined
  const status = query.status as string | undefined

  const where: any = {}
  if (type) where.type = type
  if (status) where.status = status

  const [payments, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      include: {
        invoice: { select: { id: true, invoiceNumber: true } },
        client: { select: { id: true, name: true } },
        provider: { select: { id: true, name: true } },
        account: { select: { id: true, code: true, name: true } },
        createdBy: { select: { id: true, name: true } },
      },
      orderBy: { date: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.payment.count({ where }),
  ])

  return { data: payments, total, page, limit }
})
