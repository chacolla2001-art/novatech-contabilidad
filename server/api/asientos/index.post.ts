export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const userId = event.context.user.id

  if (!body.date || !body.description || !body.lines?.length) {
    throw createError({ statusCode: 400, statusMessage: 'Campos requeridos: date, description, lines' })
  }

  const totalDebit = body.lines.reduce((sum: number, l: any) => sum + (Number(l.debit) || 0), 0)
  const totalCredit = body.lines.reduce((sum: number, l: any) => sum + (Number(l.credit) || 0), 0)

  if (Math.abs(totalDebit - totalCredit) > 0.01) {
    throw createError({ statusCode: 400, statusMessage: `Débitos (${totalDebit.toFixed(2)}) y créditos (${totalCredit.toFixed(2)}) no cuadran` })
  }

  const count = await prisma.journalEntry.count()
  const entryNumber = `AST-${String(count + 1).padStart(6, '0')}`

  const entry = await prisma.journalEntry.create({
    data: {
      entryNumber,
      date: new Date(body.date),
      description: body.description,
      reference: body.reference || null,
      type: body.type || 'DIARIO',
      totalDebit,
      totalCredit,
      createdById: userId,
      lines: {
        create: body.lines.map((l: any) => ({
          accountId: l.accountId,
          description: l.description || null,
          debit: Number(l.debit) || 0,
          credit: Number(l.credit) || 0,
          costCenterId: l.costCenterId || null,
        })),
      },
    },
    include: {
      lines: { include: { account: { select: { id: true, code: true, name: true } } } },
      createdBy: { select: { id: true, name: true } },
    },
  })

  return entry
})
