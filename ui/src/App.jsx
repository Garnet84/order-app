import { useState } from 'react'
import Header from './components/Header'
import OrderPage from './pages/OrderPage'
import AdminPage from './pages/AdminPage'
import { MENUS, formatPrice } from './data/menus'
import './App.css'

const INITIAL_INVENTORY = MENUS.map((menu) => ({
  menuId: menu.id,
  name: menu.name,
  stock: 10,
}))

let nextOrderId = 1

function App() {
  const [activePage, setActivePage] = useState('order')
  const [inventory, setInventory] = useState(INITIAL_INVENTORY)
  const [orders, setOrders] = useState([])

  function handleChangeStock(menuId, delta) {
    setInventory((prev) =>
      prev.map((item) => {
        if (item.menuId !== menuId) return item
        return { ...item, stock: Math.max(0, item.stock + delta) }
      }),
    )
  }

  function handleSubmitOrder(cartItems) {
    const required = {}
    for (const item of cartItems) {
      required[item.menuId] = (required[item.menuId] || 0) + item.quantity
    }

    for (const [menuId, quantity] of Object.entries(required)) {
      const stockItem = inventory.find((item) => item.menuId === Number(menuId))
      if (!stockItem || stockItem.stock < quantity) {
        return {
          ok: false,
          message: `${stockItem?.name ?? '메뉴'} 재고가 부족합니다.`,
        }
      }
    }

    const totalAmount = cartItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    )

    const newOrder = {
      id: nextOrderId++,
      createdAt: new Date().toISOString(),
      status: 'accepted',
      items: cartItems.map((item) => ({ ...item })),
      totalAmount,
    }

    setInventory((prev) =>
      prev.map((item) => {
        const used = required[item.menuId] || 0
        return used ? { ...item, stock: item.stock - used } : item
      }),
    )
    setOrders((prev) => [newOrder, ...prev])

    return { ok: true, totalAmount: formatPrice(totalAmount) }
  }

  function handleUpdateOrderStatus(orderId, nextStatus) {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: nextStatus } : order,
      ),
    )
  }

  return (
    <div className="app">
      <Header activePage={activePage} onNavigate={setActivePage} />
      {activePage === 'order' ? (
        <OrderPage onSubmitOrder={handleSubmitOrder} />
      ) : (
        <AdminPage
          inventory={inventory}
          orders={orders}
          onChangeStock={handleChangeStock}
          onUpdateOrderStatus={handleUpdateOrderStatus}
        />
      )}
    </div>
  )
}

export default App
