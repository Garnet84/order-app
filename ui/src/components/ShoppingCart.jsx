import { useState } from 'react'
import './ShoppingCart.css'

function ShoppingCart({ cart, total, onOrder, onRemoveItem, onUpdateQuantity }) {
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

  const handleQuantityChange = (itemId, change) => {
    const item = cart.find(i => i.id === itemId)
    if (item) {
      const newQuantity = item.quantity + change
      onUpdateQuantity(itemId, newQuantity)
    }
  }

  const [quantityInputs, setQuantityInputs] = useState({})

  const handleQuantityInput = (itemId, value) => {
    // 빈 값이면 임시로 저장만 하고 업데이트하지 않음
    if (value === '') {
      setQuantityInputs(prev => ({ ...prev, [itemId]: '' }))
      return
    }

    const numValue = parseInt(value)
    if (!isNaN(numValue) && numValue >= 1) {
      onUpdateQuantity(itemId, numValue)
      setQuantityInputs(prev => {
        const newInputs = { ...prev }
        delete newInputs[itemId]
        return newInputs
      })
    }
  }

  const handleQuantityBlur = (itemId, item) => {
    // 포커스를 잃을 때 빈 값이면 원래 수량으로 복원
    if (quantityInputs[itemId] === '') {
      setQuantityInputs(prev => {
        const newInputs = { ...prev }
        delete newInputs[itemId]
        return newInputs
      })
    }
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
                    <div className="item-info">
                      <span className="item-name">
                        {formatItemName(item)}
                      </span>
                      <div className="item-controls">
                        <div className="quantity-controls">
                          <button
                            className="quantity-button"
                            onClick={() => handleQuantityChange(item.id, -1)}
                            aria-label="수량 감소"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            className="quantity-input"
                            value={quantityInputs[item.id] !== undefined ? quantityInputs[item.id] : item.quantity}
                            onChange={(e) => handleQuantityInput(item.id, e.target.value)}
                            onBlur={() => handleQuantityBlur(item.id, item)}
                            min="1"
                            aria-label="수량"
                          />
                          <button
                            className="quantity-button"
                            onClick={() => handleQuantityChange(item.id, 1)}
                            aria-label="수량 증가"
                          >
                            +
                          </button>
                        </div>
                        <button
                          className="remove-button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label="삭제"
                          title="삭제"
                        >
                          ×
                        </button>
                      </div>
                    </div>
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

