export default defineEventHandler(async (event) => {
  const url = getRequestURL(event)

  if (!url.pathname.startsWith('/api/')) return
  if (url.pathname.startsWith('/api/auth/login')) return

  const authorization = getHeader(event, 'authorization')
  if (!authorization?.startsWith('Bearer ')) {
    throw createError({ statusCode: 401, statusMessage: 'Token no proporcionado' })
  }

  try {
    const token = authorization.slice(7)
    const payload = await verifyToken(token)
    event.context.user = { id: payload.id, email: payload.email, role: payload.role, name: payload.name }
  } catch {
    throw createError({ statusCode: 401, statusMessage: 'Token inválido o expirado' })
  }
})
