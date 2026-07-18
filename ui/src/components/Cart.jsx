import { formatPrice } from '../data/menus'

function formatCartLabel(item) {
  if (item.options.length === 0) {
    return `${item.name} X ${item.quantity}`
  }
  return `${item.name} (${item.options.join(', ')}) X ${item.quantity}`
}

function Cart({ items, onOrder, isSubmitting }) {
  const totalAmount = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  )

  return (
    <section className="cart">
      <h2 className="cart-title">장바구니</h2>

      {items.length === 0 ? (
        <p className="cart-empty">장바구니가 비어 있습니다.</p>
      ) : (
        <ul className="cart-list">
          {items.map((item) => (
            <li key={`${item.menuId}-${item.options.join(',')}`} className="cart-item">
              <span className="cart-item-label">{formatCartLabel(item)}</span>
              <span className="cart-item-price">
                {formatPrice(item.unitPrice * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="cart-footer">
        <p className="cart-total">총 금액 {formatPrice(totalAmount)}</p>
        <button
          type="button"
          className="btn-primary btn-order"
          onClick={onOrder}
          disabled={isSubmitting}
        >
          {isSubmitting ? '주문 중...' : '주문하기'}
        </button>
      </div>
    </section>
  )
}

export default Cart
