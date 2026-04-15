export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  if (!body.code || !body.bankName || !body.accountNumber || !body.accountType || !body.accountId) {
    throw createError({ statusCode: 400, statusMessage: 'Campos requeridos: code, bankName, accountNumber, accountType, accountId' })
  }

  const bankAccount = await prisma.bankAccount.create({
    data: {
      code: body.code,
      bankName: body.bankName,
      accountNumber: body.accountNumber,
      accountType: body.accountType,
      currency: body.currency || 'BOB',
      accountId: body.accountId,
    },
    include: { account: true },
  })

  return bankAccount
})
