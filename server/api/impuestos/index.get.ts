export default defineEventHandler(async () => {
  const taxTypes = await prisma.taxType.findMany({ orderBy: { code: 'asc' } })
  return taxTypes
})
