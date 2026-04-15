export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  if (!body.code || !body.name || !body.acquisitionDate || !body.acquisitionCost || !body.accountId || !body.usefulLife) {
    throw createError({ statusCode: 400, statusMessage: 'Campos requeridos: code, name, acquisitionDate, acquisitionCost, accountId, usefulLife' })
  }

  const asset = await prisma.fixedAsset.create({
    data: {
      code: body.code,
      name: body.name,
      description: body.description || null,
      acquisitionDate: new Date(body.acquisitionDate),
      acquisitionCost: Number(body.acquisitionCost),
      currentValue: Number(body.acquisitionCost),
      depreciationRate: Number(body.depreciationRate) || (100 / Number(body.usefulLife)),
      depreciationMethod: body.depreciationMethod || 'LINEAL',
      usefulLife: Number(body.usefulLife),
      salvageValue: Number(body.salvageValue) || 0,
      accountId: body.accountId,
      location: body.location || null,
    },
    include: { account: true },
  })

  return asset
})
