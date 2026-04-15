export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const body = await readBody(event)

  const invoice = await prisma.invoice.update({
    where: { id },
    data: {
      status: body.status,
      notes: body.notes,
      dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
    },
    include: { items: true, client: true, provider: true },
  })

  return invoice
})
