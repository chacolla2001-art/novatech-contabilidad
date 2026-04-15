export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!

  const hasLines = await prisma.journalEntryLine.findFirst({ where: { accountId: id } })
  if (hasLines) {
    throw createError({ statusCode: 400, statusMessage: 'No se puede eliminar: la cuenta tiene movimientos' })
  }

  const hasChildren = await prisma.account.findFirst({ where: { parentId: id } })
  if (hasChildren) {
    throw createError({ statusCode: 400, statusMessage: 'No se puede eliminar: la cuenta tiene subcuentas' })
  }

  await prisma.account.delete({ where: { id } })
  return { success: true }
})
