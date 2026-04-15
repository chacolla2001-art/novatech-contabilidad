export default defineEventHandler(async (event) => {
  const { id } = event.context.user
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, name: true, role: true, avatar: true, createdAt: true }
  })
  if (!user) throw createError({ statusCode: 404, statusMessage: 'Usuario no encontrado' })
  return user
})
