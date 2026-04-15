export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  if (!body.code || !body.name) {
    throw createError({ statusCode: 400, statusMessage: 'Campos requeridos: code, name' })
  }

  const client = await prisma.client.create({
    data: {
      code: body.code,
      name: body.name,
      nit: body.nit || null,
      address: body.address || null,
      phone: body.phone || null,
      email: body.email || null,
      contactPerson: body.contactPerson || null,
      creditLimit: Number(body.creditLimit) || 0,
    },
  })

  return client
})
