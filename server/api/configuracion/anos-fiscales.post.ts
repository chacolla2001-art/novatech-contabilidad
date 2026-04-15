export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  if (!body.year) throw createError({ statusCode: 400, statusMessage: 'Se requiere el año' })

  const fiscalYear = await prisma.fiscalYear.create({
    data: {
      year: Number(body.year),
      startDate: new Date(`${body.year}-01-01`),
      endDate: new Date(`${body.year}-12-31`),
      accountingPeriods: {
        create: Array.from({ length: 12 }, (_, i) => ({
          month: i + 1,
          year: Number(body.year),
        })),
      },
    },
    include: { accountingPeriods: true },
  })

  return fiscalYear
})
