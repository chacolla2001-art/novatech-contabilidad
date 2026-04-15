export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const entry = await prisma.journalEntry.findUnique({
    where: { id },
    include: {
      lines: { include: { account: { select: { id: true, code: true, name: true } }, costCenter: true } },
      createdBy: { select: { id: true, name: true } },
      approvedBy: { select: { id: true, name: true } },
    },
  })
  if (!entry) throw createError({ statusCode: 404, statusMessage: 'Asiento no encontrado' })
  return entry
})
