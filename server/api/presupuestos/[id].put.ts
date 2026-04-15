export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const body = await readBody(event)

  const budget = await prisma.budget.update({
    where: { id },
    data: {
      name: body.name,
      description: body.description,
      status: body.status,
      approvedById: body.status === 'APROBADO' ? event.context.user.id : undefined,
      approvedAt: body.status === 'APROBADO' ? new Date() : undefined,
    },
    include: { items: { include: { account: true } }, fiscalYear: true },
  })

  return budget
})
