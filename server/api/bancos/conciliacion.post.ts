export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const userId = event.context.user.id

  if (!body.bankAccountId || !body.statementBalance) {
    throw createError({ statusCode: 400, statusMessage: 'Campos requeridos: bankAccountId, statementBalance' })
  }

  const bankAccount = await prisma.bankAccount.findUnique({ where: { id: body.bankAccountId } })
  if (!bankAccount) throw createError({ statusCode: 404, statusMessage: 'Cuenta bancaria no encontrada' })

  const reconciliation = await prisma.bankReconciliation.create({
    data: {
      bankAccountId: body.bankAccountId,
      date: new Date(),
      statementBalance: Number(body.statementBalance),
      bookBalance: bankAccount.balance,
      difference: Number(body.statementBalance) - bankAccount.balance,
      reconciledById: userId,
      notes: body.notes || null,
    },
  })

  if (body.transactionIds?.length) {
    await prisma.bankTransaction.updateMany({
      where: { id: { in: body.transactionIds } },
      data: { isReconciled: true, reconciliationId: reconciliation.id },
    })
  }

  return reconciliation
})
