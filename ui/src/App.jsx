import { useCallback, useEffect, useRef, useState } from 'react'
import Header from './components/Header'
import Toast from './components/Toast'
import OrderPage from './pages/OrderPage'
import AdminPage from './pages/AdminPage'
import {
  createOrder,
  fetchMenus,
  fetchOrders,
  normalizeOrder,
  updateMenuStock,
  updateOrderStatus,
} from './api/client'
import './App.css'

function toInventory(menus) {
  return menus.map((menu) => ({
    menuId: menu.id,
    name: menu.name,
    stock: menu.stock,
  }))
}

function App() {
  const [activePage, setActivePage] = useState('order')
  const [menus, setMenus] = useState([])
  const [inventory, setInventory] = useState([])
  const [orders, setOrders] = useState([])
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(true)
  const toastTimer = useRef(null)

  const showToast = useCallback((message, type = 'info') => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setToast({ message, type })
    toastTimer.current = setTimeout(() => setToast(null), 3000)
  }, [])

  const loadMenus = useCallback(async () => {
    const data = await fetchMenus()
    setMenus(data)
    setInventory(toInventory(data))
    return data
  }, [])

  const loadOrders = useCallback(async () => {
    const data = await fetchOrders()
    setOrders(data.map(normalizeOrder))
    return data
  }, [])

  useEffect(() => {
    async function init() {
      try {
        setLoading(true)
        await Promise.all([loadMenus(), loadOrders()])
      } catch (err) {
        showToast(err.message || '데이터를 불러오지 못했습니다.', 'error')
      } finally {
        setLoading(false)
      }
    }

    init()

    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current)
    }
  }, [loadMenus, loadOrders, showToast])

  useEffect(() => {
    if (activePage !== 'admin') return

    loadOrders().catch((err) => {
      showToast(err.message || '주문 목록을 불러오지 못했습니다.', 'error')
    })
    loadMenus().catch(() => {})
  }, [activePage, loadMenus, loadOrders, showToast])

  async function handleChangeStock(menuId, delta) {
    try {
      const updated = await updateMenuStock(menuId, delta)
      setMenus((prev) =>
        prev.map((menu) =>
          menu.id === menuId ? { ...menu, stock: updated.stock } : menu,
        ),
      )
      setInventory((prev) =>
        prev.map((item) =>
          item.menuId === menuId ? { ...item, stock: updated.stock } : item,
        ),
      )
    } catch (err) {
      showToast(err.message || '재고 수정에 실패했습니다.', 'error')
    }
  }

  async function handleSubmitOrder(cartItems) {
    try {
      const payload = cartItems.map((item) => ({
        menuId: item.menuId,
        quantity: item.quantity,
        optionIds: item.optionIds || [],
      }))

      await createOrder(payload)
      await Promise.all([loadMenus(), loadOrders()])
      return { ok: true }
    } catch (err) {
      return {
        ok: false,
        message: err.message || '주문에 실패했습니다.',
      }
    }
  }

  async function handleUpdateOrderStatus(orderId, nextStatus) {
    try {
      const updated = await updateOrderStatus(orderId, nextStatus)
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? normalizeOrder(updated) : order,
        ),
      )
    } catch (err) {
      showToast(err.message || '주문 상태 변경에 실패했습니다.', 'error')
    }
  }

  return (
    <div className="app">
      <Header activePage={activePage} onNavigate={setActivePage} />
      <Toast
        message={toast?.message}
        type={toast?.type}
        onClose={() => setToast(null)}
      />
      {loading ? (
        <p className="orders-empty">불러오는 중...</p>
      ) : activePage === 'order' ? (
        <OrderPage
          menus={menus}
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
