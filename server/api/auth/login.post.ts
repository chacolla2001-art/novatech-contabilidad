// In-memory rate limiter: 5 attempts per minute per IP
const loginAttempts = new Map<string, number[]>()

export default defineEventHandler(async (event) => {
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const now = Date.now()
  const cutoff = now - 60_000
  const attempts = (loginAttempts.get(ip) || []).filter(t => t > cutoff)

  if (attempts.length >= 5) {
    const wait = Math.ceil((attempts[0] + 60_000 - now) / 1000)
    throw createError({ statusCode: 429, statusMessage: `Demasiados intentos. Intente de nuevo en ${wait} segundos.` })
  }

  const body = await readBody(event)
  if (!body?.email || !body?.password) {
    throw createError({ statusCode: 400, statusMessage: 'Email y contraseña son requeridos' })
  }

  const user = await prisma.user.findUnique({ where: { email: body.email } })
  if (!user || !user.isActive) {
    attempts.push(now)
    loginAttempts.set(ip, attempts)
    throw createError({ statusCode: 401, statusMessage: 'Credenciales inválidas' })
  }

  const valid = await comparePassword(body.password, user.password)
  if (!valid) {
    attempts.push(now)
    loginAttempts.set(ip, attempts)
    throw createError({ statusCode: 401, statusMessage: 'Credenciales inválidas' })
  }

  // Clear attempts on success
  loginAttempts.delete(ip)

  const token = await signToken({ id: user.id, email: user.email, role: user.role, name: user.name })

  return { token, user: { id: user.id, email: user.email, name: user.name, role: user.role, avatar: user.avatar } }
})
