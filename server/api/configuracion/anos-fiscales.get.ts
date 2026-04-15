export default defineEventHandler(async () => {
  const fiscalYears = await prisma.fiscalYear.findMany({
    include: { accountingPeriods: { orderBy: { month: 'asc' } } },
    orderBy: { year: 'desc' },
  })
  return fiscalYears
})
