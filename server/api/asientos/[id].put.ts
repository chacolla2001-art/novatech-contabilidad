export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const body = await readBody(event)
  const userId = event.context.user.id

  const existing = await prisma.journalEntry.findUnique({ where: { id } })
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Asiento no encontrado' })

  if (body.action === 'aprobar') {
    if (existing.status !== 'BORRADOR') {
      throw createError({ statusCode: 400, statusMessage: 'Solo se pueden aprobar asientos en borrador' })
    }
    const entry = await prisma.journalEntry.update({
      where: { id },
      data: { status: 'APROBADO', approvedById: userId, approvedAt: new Date() },
      include: { lines: { include: { account: true } }, createdBy: { select: { id: true, name: true } } },
    })
    for (const line of entry.lines) {
      const delta = line.account.nature === 'DEUDORA'
        ? line.debit - line.credit
        : line.credit - line.debit
      await prisma.account.update({ where: { id: line.accountId }, data: { balance: { increment: delta } } })
    }
    return entry
  }

  if (body.action === 'anular') {
    if (existing.status === 'ANULADO') {
      throw createError({ statusCode: 400, statusMessage: 'El asiento ya está anulado' })
    }
    if (existing.status === 'APROBADO') {
      const lines = await prisma.journalEntryLine.findMany({
        where: { journalEntryId: id },
        include: { account: true },
      })
      for (const line of lines) {
        const delta = line.account.nature === 'DEUDORA'
          ? -(line.debit - line.credit)
          : -(line.credit - line.debit)
        await prisma.account.update({ where: { id: line.accountId }, data: { balance: { increment: delta } } })
      }
    }
    return await prisma.journalEntry.update({
      where: { id },
      data: { status: 'ANULADO' },
      include: { lines: { include: { account: true } }, createdBy: { select: { id: true, name: true } } },
    })
  }

  if (existing.status !== 'BORRADOR') {
    throw createError({ statusCode: 400, statusMessage: 'Solo se pueden editar asientos en borrador' })
  }

  if (body.lines) {
    await prisma.journalEntryLine.deleteMany({ where: { journalEntryId: id } })
    const totalDebit = body.lines.reduce((s: number, l: any) => s + (Number(l.debit) || 0), 0)
    const totalCredit = body.lines.reduce((s: number, l: any) => s + (Number(l.credit) || 0), 0)
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      throw createError({ statusCode: 400, statusMessage: 'Débitos y créditos no cuadran' })
    }
    return await prisma.journalEntry.update({
      where: { id },
      data: {
        description: body.description ?? existing.description,
        date: body.date ? new Date(body.date) : undefined,
        reference: body.reference,
        type: body.type,
        totalDebit,
        totalCredit,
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
      include: { lines: { include: { account: true } }, createdBy: { select: { id: true, name: true } } },
    })
  }

  return await prisma.journalEntry.update({
    where: { id },
    data: { description: body.description, reference: body.reference, type: body.type },
    include: { lines: { include: { account: true } }, createdBy: { select: { id: true, name: true } } },
  })
})
