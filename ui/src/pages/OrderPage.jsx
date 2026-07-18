import { useState } from 'react'
import { MENUS, sameOptions } from '../data/menus'
import MenuCard from '../components/MenuCard'
import Cart from '../components/Cart'

function OrderPage({ onSubmitOrder }) {
  const [cart, setCart] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleAdd(item) {
    setCart((prev) => {
      const index = prev.findIndex(
        (cartItem) =>
          cartItem.menuId === item.menuId &&
          sameOptions(cartItem.options, item.options),
      )

      if (index === -1) {
        return [...prev, item]
      }

      return prev.map((cartItem, i) =>
        i === index
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem,
      )
    })
  }

  async function handleOrder() {
    if (cart.length === 0) {
      alert('장바구니가 비어 있습니다. 메뉴를 담아 주세요.')
      return
    }

    setIsSubmitting(true)
    try {
      const result = onSubmitOrder(cart)
      if (!result.ok) {
        alert(result.message)
        return
      }
      alert('주문이 완료되었습니다.')
      setCart([])
    } catch {
      alert('주문에 실패했습니다. 다시 시도해 주세요.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="order-page">
      <section className="menu-grid">
        {MENUS.map((menu) => (
          <MenuCard key={menu.id} menu={menu} onAdd={handleAdd} />
        ))}
      </section>
      <Cart items={cart} onOrder={handleOrder} isSubmitting={isSubmitting} />
    </main>
  )
}

export default OrderPage
