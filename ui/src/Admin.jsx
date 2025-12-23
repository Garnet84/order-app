import { useState, useEffect } from 'react'
import './Admin.css'
import Header from './components/Header'
import AdminDashboard from './components/AdminDashboard'
import InventoryStatus from './components/InventoryStatus'
import OrderStatus from './components/OrderStatus'

// 임시 재고 데이터
const initialInventory = [
  { id: 1, menuName: '아메리카노(ICE)', stock: 10 },
  { id: 2, menuName: '아메리카노(HOT)', stock: 10 },
  { id: 3, menuName: '카페라떼', stock: 10 }
]

// localStorage에서 주문 데이터 로드
const loadOrdersFromStorage = () => {
  try {
    const storedOrders = localStorage.getItem('orders')
    if (storedOrders) {
      const orders = JSON.parse(storedOrders)
      // Date 객체로 변환
      return orders.map(order => ({
        ...order,
        orderTime: new Date(order.orderTime)
      }))
    }
  } catch (error) {
    console.error('주문 데이터 로드 실패:', error)
  }
  return []
}

function Admin() {
  const [inventory, setInventory] = useState(initialInventory)
  const [orders, setOrders] = useState(loadOrdersFromStorage)

  // localStorage에서 주문 데이터를 주기적으로 확인
  useEffect(() => {
    const checkForNewOrders = () => {
      const storedOrders = loadOrdersFromStorage()
      setOrders(storedOrders)
    }

    // 초기 로드
    checkForNewOrders()

    // 주기적으로 확인 (1초마다)
    const interval = setInterval(checkForNewOrders, 1000)

    return () => clearInterval(interval)
  }, [])

  // 통계 계산
  const statistics = {
    totalOrders: orders.length,
    receivedOrders: orders.filter(o => o.status === 'received').length,
    inProductionOrders: orders.filter(o => o.status === 'in_production').length,
    completedOrders: orders.filter(o => o.status === 'completed').length
  }

  // 재고 수정
  const updateInventory = (menuId, change) => {
    setInventory(prev => 
      prev.map(item => 
        item.id === menuId 
          ? { ...item, stock: Math.max(0, item.stock + change) }
          : item
      )
    )
  }

  // 주문 상태 변경
  const updateOrderStatus = (orderId, newStatus) => {
    setOrders(prev => {
      const order = prev.find(o => o.id === orderId)
      if (!order) return prev

      // 제조 완료 시 재고 차감
      if (newStatus === 'completed' && order.status !== 'completed') {
        setInventory(currentInventory => {
          return currentInventory.map(invItem => {
            // 주문의 각 아이템을 확인하여 재고 차감
            const orderItem = order.items.find(item => item.menuName === invItem.menuName)
            if (orderItem) {
              return {
                ...invItem,
                stock: Math.max(0, invItem.stock - orderItem.quantity)
              }
            }
            return invItem
          })
        })
      }

      const updatedOrders = prev.map(order =>
        order.id === orderId
          ? { ...order, status: newStatus }
          : order
      )

      // localStorage에 업데이트된 주문 저장
      localStorage.setItem('orders', JSON.stringify(updatedOrders))

      return updatedOrders
    })
  }

  return (
    <div className="admin-app">
      <Header currentPage="admin" />
      <main className="admin-main-content">
        <AdminDashboard statistics={statistics} />
        <InventoryStatus 
          inventory={inventory} 
          onUpdateInventory={updateInventory}
        />
        <OrderStatus 
          orders={orders}
          onUpdateOrderStatus={updateOrderStatus}
        />
      </main>
    </div>
  )
}

export default Admin

