export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const body = await readBody(event)

  const account = await prisma.account.update({
    where: { id },
    data: {
      name: body.name,
      description: body.description,
      categoryId: body.categoryId,
      parentId: body.parentId,
      level: body.level,
      nature: body.nature,
      isActive: body.isActive,
    },
    include: { category: true },
  })

  return account
})
