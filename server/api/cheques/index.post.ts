export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  if (!body.checkBookId || !body.date || !body.amount || !body.payTo) {
    throw createError({ statusCode: 400, statusMessage: 'Campos requeridos: checkBookId, date, amount, payTo' })
  }

  const checkBook = await prisma.checkBook.findUnique({ where: { id: body.checkBookId } })
  if (!checkBook || !checkBook.isActive) {
    throw createError({ statusCode: 400, statusMessage: 'Talonario no disponible' })
  }
  if (checkBook.currentNumber > checkBook.endNumber) {
    throw createError({ statusCode: 400, statusMessage: 'Talonario agotado' })
  }

  const check = await prisma.check.create({
    data: {
      checkBookId: body.checkBookId,
      checkNumber: checkBook.currentNumber,
      date: new Date(body.date),
      amount: Number(body.amount),
      payTo: body.payTo,
      concept: body.concept || null,
    },
  })

  await prisma.checkBook.update({
    where: { id: body.checkBookId },
    data: { currentNumber: { increment: 1 } },
  })

  return check
})
