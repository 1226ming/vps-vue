export const formatCurrency = (value: number) =>
  new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(value)

export const formatPercent = (value: number) => `${Math.round(value)}%`

export const formatGb = (value: number) => `${value.toFixed(1)} GB`
