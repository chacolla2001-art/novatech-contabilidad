export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const fiscalYearId = query.fiscalYearId as string | undefined

  const where: any = {}
  if (fiscalYearId) where.fiscalYearId = fiscalYearId

  const periods = await prisma.accountingPeriod.findMany({
    where,
    include: { fiscalYear: { select: { year: true } } },
    orderBy: [{ year: 'desc' }, { month: 'asc' }],
  })

  return periods
})
