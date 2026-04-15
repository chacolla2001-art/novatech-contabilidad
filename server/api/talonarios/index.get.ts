export default defineEventHandler(async () => {
  const checkBooks = await prisma.checkBook.findMany({
    include: { bankAccount: { select: { id: true, bankName: true, accountNumber: true } } },
    orderBy: { series: 'asc' },
  })
  return checkBooks
})
