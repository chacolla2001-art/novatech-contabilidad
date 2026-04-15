export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const existing = await prisma.company.findFirst()

  if (existing) {
    return await prisma.company.update({
      where: { id: existing.id },
      data: {
        name: body.name,
        nit: body.nit,
        address: body.address,
        phone: body.phone,
        email: body.email,
        logo: body.logo,
        fiscalYear: body.fiscalYear,
        currency: body.currency,
      },
    })
  }

  return await prisma.company.create({
    data: {
      name: body.name || 'NovaTech',
      nit: body.nit || '0',
      address: body.address,
      phone: body.phone,
      email: body.email,
      currency: body.currency || 'BOB',
    },
  })
})
