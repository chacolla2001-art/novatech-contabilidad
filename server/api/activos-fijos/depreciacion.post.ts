export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const assets = await prisma.fixedAsset.findMany({ where: { status: 'ACTIVO' } })

  const entries: any[] = []
  for (const asset of assets) {
    if (asset.currentValue <= asset.salvageValue) continue

    let amount = 0
    if (asset.depreciationMethod === 'LINEAL') {
      amount = (asset.acquisitionCost - asset.salvageValue) / asset.usefulLife / 12
    } else if (asset.depreciationMethod === 'ACELERADA') {
      amount = ((asset.acquisitionCost - asset.salvageValue) / asset.usefulLife / 12) * 2
    } else {
      amount = (asset.acquisitionCost - asset.salvageValue) / asset.usefulLife / 12
    }

    amount = Math.min(amount, asset.currentValue - asset.salvageValue)
    const newAccumulated = asset.accumulatedDepreciation + amount
    const bookValue = asset.acquisitionCost - newAccumulated

    await prisma.fixedAsset.update({
      where: { id: asset.id },
      data: {
        accumulatedDepreciation: newAccumulated,
        currentValue: bookValue,
        status: bookValue <= asset.salvageValue ? 'DEPRECIADO' : 'ACTIVO',
      },
    })

    await prisma.depreciationEntry.create({
      data: {
        fixedAssetId: asset.id,
        date: new Date(body.date || new Date()),
        amount,
        accumulatedAmount: newAccumulated,
        bookValue,
      },
    })

    entries.push({ assetId: asset.id, assetName: asset.name, amount, bookValue })
  }

  return { processed: entries.length, entries }
})
