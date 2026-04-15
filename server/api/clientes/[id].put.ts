export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const body = await readBody(event)

  const client = await prisma.client.update({
    where: { id },
    data: {
      name: body.name,
      nit: body.nit,
      address: body.address,
      phone: body.phone,
      email: body.email,
      contactPerson: body.contactPerson,
      creditLimit: body.creditLimit !== undefined ? Number(body.creditLimit) : undefined,
      isActive: body.isActive,
    },
  })

  return client
})
