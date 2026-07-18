import { formatPrice } from '../data/menus'
import {
  formatOrderDate,
  formatOrderItems,
  getNextOrderAction,
  getStockStatus,
} from '../utils/format'

function AdminPage({ inventory, orders, onChangeStock, onUpdateOrderStatus }) {
  const stats = {
    total: orders.length,
    accepted: orders.filter((order) => order.status === 'accepted').length,
    preparing: orders.filter((order) => order.status === 'preparing').length,
    completed: orders.filter((order) => order.status === 'completed').length,
  }

  return (
    <main className="admin-page">
      <section className="admin-section">
        <h2 className="admin-section-title">관리자 대시보드</h2>
        <p className="dashboard-stats">
          총 주문 {stats.total} / 주문 접수 {stats.accepted} / 제조 중{' '}
          {stats.preparing} / 제조 완료 {stats.completed}
        </p>
      </section>

      <section className="admin-section">
        <h2 className="admin-section-title">재고 현황</h2>
        <div className="inventory-grid">
          {inventory.map((item) => {
            const status = getStockStatus(item.stock)
            return (
              <article key={item.menuId} className="inventory-card">
                <div className="inventory-info">
                  <h3 className="inventory-name">{item.name}</h3>
                  <p className="inventory-stock">
                    {item.stock}개
                    <span className={`stock-badge stock-${status.key}`}>
                      {status.label}
                    </span>
                  </p>
                </div>
                <div className="inventory-actions">
                  <button
                    type="button"
                    className="btn-stock"
                    onClick={() => onChangeStock(item.menuId, 1)}
                    aria-label={`${item.name} 재고 증가`}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="btn-stock"
                    onClick={() => onChangeStock(item.menuId, -1)}
                    aria-label={`${item.name} 재고 감소`}
                    disabled={item.stock <= 0}
                  >
                    -
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="admin-section">
        <h2 className="admin-section-title">주문 현황</h2>
        {orders.length === 0 ? (
          <p className="orders-empty">접수된 주문이 없습니다.</p>
        ) : (
          <ul className="order-list">
            {orders.map((order) => {
              const action = getNextOrderAction(order.status)
              return (
                <li key={order.id} className="order-row">
                  <span className="order-date">
                    {formatOrderDate(order.createdAt)}
                  </span>
                  <span className="order-items">
                    {formatOrderItems(order.items)}
                  </span>
                  <span className="order-price">
                    {formatPrice(order.totalAmount)}
                  </span>
                  <span className="order-status-label">
                    {order.status === 'accepted' && '주문 접수'}
                    {order.status === 'preparing' && '제조 중'}
                    {order.status === 'completed' && '제조 완료'}
                  </span>
                  {action ? (
                    <button
                      type="button"
                      className="btn-primary btn-order-action"
                      onClick={() =>
                        onUpdateOrderStatus(order.id, action.nextStatus)
                      }
                    >
                      {action.label}
                    </button>
                  ) : (
                    <span className="order-action-placeholder" />
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </main>
  )
}

export default AdminPage
