export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  if (!body.code || !body.name) {
    throw createError({ statusCode: 400, statusMessage: 'Campos requeridos: code, name' })
  }

  const costCenter = await prisma.costCenter.create({
    data: {
      code: body.code,
      name: body.name,
      description: body.description || null,
    },
  })

  return costCenter
})
