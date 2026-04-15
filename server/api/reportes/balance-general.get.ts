export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const date = query.date as string || new Date().toISOString().split('T')[0]

  const accounts = await prisma.account.findMany({
    include: { category: true },
    orderBy: { code: 'asc' },
  })

  const activos = accounts.filter(a => a.category.name.toLowerCase().includes('activo'))
  const pasivos = accounts.filter(a => a.category.name.toLowerCase().includes('pasivo'))
  const patrimonio = accounts.filter(a => a.category.name.toLowerCase().includes('patrimonio') || a.category.name.toLowerCase().includes('capital'))

  const totalActivos = activos.reduce((s, a) => s + a.balance, 0)
  const totalPasivos = pasivos.reduce((s, a) => s + a.balance, 0)
  const totalPatrimonio = patrimonio.reduce((s, a) => s + a.balance, 0)

  return {
    date,
    activos: { accounts: activos, total: totalActivos },
    pasivos: { accounts: pasivos, total: totalPasivos },
    patrimonio: { accounts: patrimonio, total: totalPatrimonio },
    cuadre: totalActivos - totalPasivos - totalPatrimonio,
  }
})
