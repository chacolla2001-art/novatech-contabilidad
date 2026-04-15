export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const userId = event.context.user.id

  if (!body.type || !body.date || !body.amount || !body.method || !body.accountId) {
    throw createError({ statusCode: 400, statusMessage: 'Campos requeridos: type, date, amount, method, accountId' })
  }

  const count = await prisma.payment.count()
  const paymentNumber = `PAG-${String(count + 1).padStart(6, '0')}`

  const payment = await prisma.payment.create({
    data: {
      paymentNumber,
      type: body.type,
      date: new Date(body.date),
      amount: Number(body.amount),
      method: body.method,
      reference: body.reference || null,
      invoiceId: body.invoiceId || null,
      clientId: body.clientId || null,
      providerId: body.providerId || null,
      accountId: body.accountId,
      description: body.description || null,
      createdById: userId,
    },
    include: { account: true, invoice: true, client: true, provider: true },
  })

  return payment
})
