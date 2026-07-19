export function formatOrderDate(date) {
  const value = date instanceof Date ? date : new Date(date)
  const month = value.getMonth() + 1
  const day = value.getDate()
  const hours = String(value.getHours()).padStart(2, '0')
  const minutes = String(value.getMinutes()).padStart(2, '0')
  return `${month}월 ${day}일 ${hours}:${minutes}`
}

export function formatOrderItems(items) {
  return items
    .map((item) => {
      const name = item.name || item.menuName
      const optionsList = item.options || []
      const options =
        optionsList.length > 0 ? ` (${optionsList.join(', ')})` : ''
      return `${name}${options} x ${item.quantity}`
    })
    .join(', ')
}

export function getStockStatus(stock) {
  if (stock <= 0) return { key: 'soldout', label: '품절' }
  if (stock < 5) return { key: 'warning', label: '주의' }
  return { key: 'ok', label: '정상' }
}

export function getNextOrderAction(status) {
  if (status === 'accepted') {
    return { label: '제조 시작', nextStatus: 'preparing' }
  }
  if (status === 'preparing') {
    return { label: '제조 완료', nextStatus: 'completed' }
  }
  return null
}
