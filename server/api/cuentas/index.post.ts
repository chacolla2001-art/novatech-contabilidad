export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  if (!body.code || !body.name || !body.categoryId || !body.nature) {
    throw createError({ statusCode: 400, statusMessage: 'Campos requeridos: code, name, categoryId, nature' })
  }

  const existing = await prisma.account.findUnique({ where: { code: body.code } })
  if (existing) throw createError({ statusCode: 409, statusMessage: 'El código de cuenta ya existe' })

  const account = await prisma.account.create({
    data: {
      code: body.code,
      name: body.name,
      description: body.description || null,
      categoryId: body.categoryId,
      parentId: body.parentId || null,
      level: body.level || 1,
      nature: body.nature,
    },
    include: { category: true },
  })

  return account
})
