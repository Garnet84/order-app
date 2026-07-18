import { useEffect, useRef, useState } from 'react'
import Header from './components/Header'
import Toast from './components/Toast'
import OrderPage from './pages/OrderPage'
import AdminPage from './pages/AdminPage'
import { MENUS } from './data/menus'
import {
  createOrder,
  deductInventory,
  updateOrderStatus,
  validateOrderStock,
} from './utils/order'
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
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current)
    }
  }, [])

  function showToast(message, type = 'info') {
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setToast({ message, type })
    toastTimer.current = setTimeout(() => setToast(null), 3000)
  }

  function handleChangeStock(menuId, delta) {
    setInventory((prev) =>
      prev.map((item) => {
        if (item.menuId !== menuId) return item
        return { ...item, stock: Math.max(0, item.stock + delta) }
      }),
    )
  }

  function handleSubmitOrder(cartItems) {
    const validation = validateOrderStock(cartItems, inventory)
    if (!validation.ok) {
      return validation
    }

    const newOrder = createOrder(cartItems, nextOrderId++)
    setInventory((prev) => deductInventory(prev, validation.required))
    setOrders((prev) => [newOrder, ...prev])

    return { ok: true }
  }

  function handleUpdateOrderStatus(orderId, nextStatus) {
    setOrders((prev) => updateOrderStatus(prev, orderId, nextStatus))
  }

  return (
    <div className="app">
      <Header activePage={activePage} onNavigate={setActivePage} />
      <Toast
        message={toast?.message}
        type={toast?.type}
        onClose={() => setToast(null)}
      />
      {activePage === 'order' ? (
        <OrderPage
          inventory={inventory}
          onSubmitOrder={handleSubmitOrder}
          onNotify={showToast}
        />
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
