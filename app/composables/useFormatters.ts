export function useFormatters() {
  const formatCurrency = (value: number | undefined | null) => {
    if (value == null) return 'Bs 0,00'
    return new Intl.NumberFormat('es-BO', {
      style: 'currency',
      currency: 'BOB',
      minimumFractionDigits: 2,
    }).format(value)
  }

  const formatDate = (date: string | Date | undefined | null) => {
    if (!date) return '-'
    return new Intl.DateTimeFormat('es-BO', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(date))
  }

  const formatDateTime = (date: string | Date | undefined | null) => {
    if (!date) return '-'
    return new Intl.DateTimeFormat('es-BO', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date))
  }

  const formatNumber = (value: number | undefined | null, decimals = 2) => {
    if (value == null) return '0'
    return new Intl.NumberFormat('es-BO', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value)
  }

  const formatPercent = (value: number | undefined | null) => {
    if (value == null) return '0%'
    return `${value.toFixed(1)}%`
  }

  return { formatCurrency, formatDate, formatDateTime, formatNumber, formatPercent }
}
