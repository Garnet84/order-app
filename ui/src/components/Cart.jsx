import { formatPrice } from '../data/menus'
import { formatCartLabel, getCartTotal } from '../utils/cart'

function Cart({
  items,
  onOrder,
  isSubmitting,
  onIncrease,
  onDecrease,
  onRemove,
  canIncrease,
}) {
  const totalAmount = getCartTotal(items)

  return (
    <section className="cart">
      <h2 className="cart-title">장바구니</h2>

      {items.length === 0 ? (
        <p className="cart-empty">장바구니가 비어 있습니다.</p>
      ) : (
        <ul className="cart-list">
          {items.map((item) => (
            <li
              key={`${item.menuId}-${item.options.join(',')}`}
              className="cart-item"
            >
              <div className="cart-item-main">
                <span className="cart-item-label">{formatCartLabel(item)}</span>
                <div className="cart-item-controls">
                  <button
                    type="button"
                    className="btn-cart-qty"
                    onClick={() => onDecrease(item)}
                    aria-label="수량 감소"
                  >
                    -
                  </button>
                  <span className="cart-item-qty">{item.quantity}</span>
                  <button
                    type="button"
                    className="btn-cart-qty"
                    onClick={() => onIncrease(item)}
                    disabled={!canIncrease(item)}
                    aria-label="수량 증가"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="btn-cart-remove"
                    onClick={() => onRemove(item)}
                    aria-label="삭제"
                  >
                    삭제
                  </button>
                </div>
              </div>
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
