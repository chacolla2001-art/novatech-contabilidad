export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const userId = event.context.user.id

  if (!body.type || !body.date || !body.items?.length) {
    throw createError({ statusCode: 400, statusMessage: 'Campos requeridos: type, date, items' })
  }

  const count = await prisma.invoice.count()
  const invoiceNumber = `FAC-${String(count + 1).padStart(6, '0')}`

  const items = body.items.map((item: any) => {
    const subtotal = item.quantity * item.unitPrice * (1 - (item.discount || 0) / 100)
    const total = subtotal * (1 + (item.taxRate || 13) / 100)
    return { ...item, subtotal, total }
  })

  const subtotal = items.reduce((s: number, i: any) => s + i.subtotal, 0)
  const taxAmount = items.reduce((s: number, i: any) => s + (i.total - i.subtotal), 0)
  const totalAmount = items.reduce((s: number, i: any) => s + i.total, 0)

  const invoice = await prisma.invoice.create({
    data: {
      invoiceNumber,
      type: body.type,
      date: new Date(body.date),
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      clientId: body.clientId || null,
      providerId: body.providerId || null,
      subtotal,
      taxAmount,
      discountAmount: body.discountAmount || 0,
      totalAmount,
      notes: body.notes || null,
      createdById: userId,
      items: {
        create: items.map((i: any) => ({
          description: i.description,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          discount: i.discount || 0,
          taxRate: i.taxRate || 13,
          subtotal: i.subtotal,
          total: i.total,
        })),
      },
    },
    include: { items: true, client: true, provider: true },
  })

  return invoice
})
