import { useState } from 'react'
import { MENUS } from '../data/menus'
import MenuCard from '../components/MenuCard'
import Cart from '../components/Cart'
import {
  mergeCartItem,
  removeCartItem,
  updateCartQuantity,
} from '../utils/cart'
import { getRemainingStock } from '../utils/order'

function OrderPage({ inventory, onSubmitOrder, onNotify }) {
  const [cart, setCart] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleAdd(item) {
    const remaining = getRemainingStock(inventory, cart, item.menuId)
    if (remaining <= 0) {
      onNotify('재고가 부족합니다.', 'error')
      return
    }
    setCart((prev) => mergeCartItem(prev, item))
  }

  function handleIncrease(item) {
    const remaining = getRemainingStock(inventory, cart, item.menuId)
    if (remaining <= 0) {
      onNotify('재고가 부족합니다.', 'error')
      return
    }
    setCart((prev) =>
      updateCartQuantity(prev, item.menuId, item.options, item.quantity + 1),
    )
  }

  function handleDecrease(item) {
    setCart((prev) =>
      updateCartQuantity(prev, item.menuId, item.options, item.quantity - 1),
    )
  }

  function handleRemove(item) {
    setCart((prev) => removeCartItem(prev, item.menuId, item.options))
  }

  function canIncrease(item) {
    return getRemainingStock(inventory, cart, item.menuId) > 0
  }

  async function handleOrder() {
    if (cart.length === 0) {
      onNotify('장바구니가 비어 있습니다. 메뉴를 담아 주세요.', 'error')
      return
    }

    setIsSubmitting(true)
    try {
      const result = onSubmitOrder(cart)
      if (!result.ok) {
        onNotify(result.message, 'error')
        return
      }
      onNotify('주문이 완료되었습니다.', 'success')
      setCart([])
    } catch {
      onNotify('주문에 실패했습니다. 다시 시도해 주세요.', 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="order-page">
      <section className="menu-grid">
        {MENUS.map((menu) => (
          <MenuCard
            key={menu.id}
            menu={menu}
            remainingStock={getRemainingStock(inventory, cart, menu.id)}
            onAdd={handleAdd}
          />
        ))}
      </section>
      <Cart
        items={cart}
        onOrder={handleOrder}
        isSubmitting={isSubmitting}
        onIncrease={handleIncrease}
        onDecrease={handleDecrease}
        onRemove={handleRemove}
        canIncrease={canIncrease}
      />
    </main>
  )
}

export default OrderPage
