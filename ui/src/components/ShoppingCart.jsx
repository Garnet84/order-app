import './ShoppingCart.css'

function ShoppingCart({ cart, total, onOrder }) {
  const formatItemName = (item) => {
    if (item.optionNames) {
      return `${item.menuName} (${item.optionNames})`
    }
    return item.menuName
  }

  const getItemPrice = (item) => {
    const optionPrice = item.selectedOptions.reduce((sum, opt) => sum + opt.price, 0)
    return (item.basePrice + optionPrice) * item.quantity
  }

  return (
    <div className="shopping-cart">
      <div className="shopping-cart-wrapper">
        <h3 className="cart-title">장바구니</h3>
        {cart.length === 0 ? (
          <p className="cart-empty">장바구니가 비어있습니다.</p>
        ) : (
          <div className="cart-content">
            <div className="cart-items-section">
              <div className="cart-items">
                {cart.map(item => (
                  <div key={item.id} className="cart-item">
                    <span className="item-name">
                      {formatItemName(item)} X {item.quantity}
                    </span>
                    <span className="item-price">
                      {getItemPrice(item).toLocaleString()}원
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="cart-summary-section">
              <div className="cart-total">
                <span className="total-label">총 금액</span>
                <span className="total-amount">{total.toLocaleString()}원</span>
              </div>
              <button className="order-button" onClick={onOrder}>
                주문하기
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ShoppingCart

