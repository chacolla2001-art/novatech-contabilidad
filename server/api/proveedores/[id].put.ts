export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const body = await readBody(event)

  const provider = await prisma.provider.update({
    where: { id },
    data: {
      name: body.name,
      nit: body.nit,
      address: body.address,
      phone: body.phone,
      email: body.email,
      contactPerson: body.contactPerson,
      isActive: body.isActive,
    },
  })

  return provider
})
