import './OrderStatus.css'

function OrderStatus({ orders, onUpdateOrderStatus }) {
  const formatDate = (date) => {
    const month = date.getMonth() + 1
    const day = date.getDate()
    const hours = date.getHours()
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${month}월 ${day}일 ${hours}:${minutes}`
  }

  const formatItems = (items) => {
    return items.map(item => {
      let itemText = item.menuName
      if (item.options && item.options.length > 0) {
        const optionNames = item.options.map(opt => opt.name).join(', ')
        itemText += ` (${optionNames})`
      }
      return `${itemText} x ${item.quantity}`
    }).join(', ')
  }

  const getStatusButton = (order) => {
    switch (order.status) {
      case 'pending':
        return (
          <button
            className="status-button"
            onClick={() => onUpdateOrderStatus(order.id, 'received')}
          >
            주문 접수
          </button>
        )
      case 'received':
        return (
          <button
            className="status-button"
            onClick={() => onUpdateOrderStatus(order.id, 'in_production')}
          >
            제조 시작
          </button>
        )
      case 'in_production':
        return (
          <button
            className="status-button"
            onClick={() => onUpdateOrderStatus(order.id, 'completed')}
          >
            제조 완료
          </button>
        )
      case 'completed':
        return <span className="status-completed">완료</span>
      default:
        return null
    }
  }

  // 최신 주문이 위에 오도록 정렬
  const sortedOrders = [...orders].sort((a, b) => b.orderTime - a.orderTime)

  return (
    <div className="order-status">
      <h2 className="order-title">주문 현황</h2>
      {sortedOrders.length === 0 ? (
        <p className="order-empty">주문이 없습니다.</p>
      ) : (
        <div className="order-list">
          {sortedOrders.map(order => (
            <div key={order.id} className="order-card">
              <div className="order-info">
                <div className="order-time">{formatDate(order.orderTime)}</div>
                <div className="order-items">{formatItems(order.items)}</div>
                <div className="order-amount">{order.totalAmount.toLocaleString()}원</div>
              </div>
              <div className="order-action">
                {getStatusButton(order)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default OrderStatus

