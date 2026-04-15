export default defineEventHandler(async () => {
  const company = await prisma.company.findFirst()
  return company || { name: 'NovaTech', nit: '', currency: 'BOB' }
})
