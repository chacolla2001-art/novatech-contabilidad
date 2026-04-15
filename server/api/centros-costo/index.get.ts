export default defineEventHandler(async () => {
  const costCenters = await prisma.costCenter.findMany({ orderBy: { code: 'asc' } })
  return costCenters
})
