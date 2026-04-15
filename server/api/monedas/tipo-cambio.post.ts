export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  if (!body.fromCurrencyId || !body.toCurrencyId || !body.rate || !body.date) {
    throw createError({ statusCode: 400, statusMessage: 'Campos requeridos: fromCurrencyId, toCurrencyId, rate, date' })
  }

  const rate = await prisma.exchangeRate.upsert({
    where: {
      fromCurrencyId_toCurrencyId_date: {
        fromCurrencyId: body.fromCurrencyId,
        toCurrencyId: body.toCurrencyId,
        date: new Date(body.date),
      },
    },
    update: { rate: Number(body.rate) },
    create: {
      fromCurrencyId: body.fromCurrencyId,
      toCurrencyId: body.toCurrencyId,
      rate: Number(body.rate),
      date: new Date(body.date),
    },
  })

  return rate
})
