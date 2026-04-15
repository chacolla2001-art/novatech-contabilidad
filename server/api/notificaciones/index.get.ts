export default defineEventHandler(async (event) => {
  const userId = event.context.user.id
  const query = getQuery(event)
  const unreadOnly = query.unread === 'true'

  const where: any = { userId }
  if (unreadOnly) where.isRead = false

  const notifications = await prisma.notification.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 20,
  })

  return notifications
})
