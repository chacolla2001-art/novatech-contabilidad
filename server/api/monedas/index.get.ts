export default defineEventHandler(async () => {
  const currencies = await prisma.currency.findMany({ orderBy: { code: 'asc' } })
  return currencies
})
