export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const userId = event.context.user.id

  if (!body.name || !body.fiscalYearId || !body.items?.length) {
    throw createError({ statusCode: 400, statusMessage: 'Campos requeridos: name, fiscalYearId, items' })
  }

  const totalAmount = body.items.reduce((s: number, i: any) => s + (Number(i.plannedAmount) || 0), 0)

  const budget = await prisma.budget.create({
    data: {
      name: body.name,
      description: body.description || null,
      fiscalYearId: body.fiscalYearId,
      totalAmount,
      createdById: userId,
      items: {
        create: body.items.map((i: any) => ({
          accountId: i.accountId,
          description: i.description || null,
          plannedAmount: Number(i.plannedAmount) || 0,
        })),
      },
    },
    include: { items: { include: { account: true } }, fiscalYear: true },
  })

  return budget
})
