export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      items: true,
      client: true,
      provider: true,
      payments: true,
      createdBy: { select: { id: true, name: true } },
    },
  })
  if (!invoice) throw createError({ statusCode: 404, statusMessage: 'Factura no encontrada' })
  return invoice
})
