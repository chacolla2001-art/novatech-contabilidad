export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  if (!body?.email || !body?.password) {
    throw createError({ statusCode: 400, statusMessage: 'Email y contraseña son requeridos' })
  }

  const user = await prisma.user.findUnique({ where: { email: body.email } })
  if (!user || !user.isActive) {
    throw createError({ statusCode: 401, statusMessage: 'Credenciales inválidas' })
  }

  const valid = await comparePassword(body.password, user.password)
  if (!valid) {
    throw createError({ statusCode: 401, statusMessage: 'Credenciales inválidas' })
  }

  const token = await signToken({ id: user.id, email: user.email, role: user.role, name: user.name })

  return { token, user: { id: user.id, email: user.email, name: user.name, role: user.role, avatar: user.avatar } }
})
