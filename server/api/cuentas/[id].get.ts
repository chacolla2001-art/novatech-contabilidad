export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const account = await prisma.account.findUnique({
    where: { id },
    include: {
      category: true,
      parent: { select: { id: true, code: true, name: true } },
      children: { select: { id: true, code: true, name: true, balance: true } },
    },
  })
  if (!account) throw createError({ statusCode: 404, statusMessage: 'Cuenta no encontrada' })
  return account
})
