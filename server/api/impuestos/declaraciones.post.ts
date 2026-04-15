export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  if (!body.taxTypeId || !body.period || !body.startDate || !body.endDate) {
    throw createError({ statusCode: 400, statusMessage: 'Campos requeridos: taxTypeId, period, startDate, endDate' })
  }

  const count = await prisma.taxDeclaration.count()
  const declarationNumber = `DEC-${String(count + 1).padStart(6, '0')}`

  const declaration = await prisma.taxDeclaration.create({
    data: {
      declarationNumber,
      taxTypeId: body.taxTypeId,
      period: body.period,
      startDate: new Date(body.startDate),
      endDate: new Date(body.endDate),
      taxableAmount: Number(body.taxableAmount) || 0,
      taxAmount: Number(body.taxAmount) || 0,
      notes: body.notes || null,
    },
    include: { taxType: true },
  })

  return declaration
})
