import { useState } from 'react'
import './App.css'
import Header from './components/Header'
import MenuCard from './components/MenuCard'
import ShoppingCart from './components/ShoppingCart'

// 임시 메뉴 데이터
const menuItems = [
  {
    id: 1,
    name: '아메리카노(ICE)',
    price: 4000,
    description: '시원한 아이스 아메리카노',
    imageUrl: 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400&h=300&fit=crop&q=80&auto=format',
    options: [
      { id: 1, name: '샷 추가', price: 500 },
      { id: 2, name: '시럽 추가', price: 0 }
    ]
  },
  {
    id: 2,
    name: '아메리카노(HOT)',
    price: 4000,
    description: '따뜻한 핫 아메리카노',
    imageUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&h=300&fit=crop&q=80&auto=format',
    options: [
      { id: 1, name: '샷 추가', price: 500 },
      { id: 2, name: '시럽 추가', price: 0 }
    ]
  },
  {
    id: 3,
    name: '카페라떼',
    price: 5000,
    description: '부드러운 우유와 에스프레소의 조화',
    imageUrl: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=300&fit=crop&q=80&auto=format',
    options: [
      { id: 1, name: '샷 추가', price: 500 },
      { id: 2, name: '시럽 추가', price: 0 }
    ]
  },
  {
    id: 4,
    name: '카푸치노',
    price: 5000,
    description: '우유 거품이 올라간 클래식 커피',
    imageUrl: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400&h=300&fit=crop&q=80&auto=format',
    options: [
      { id: 1, name: '샷 추가', price: 500 },
      { id: 2, name: '시럽 추가', price: 0 }
    ]
  },
  {
    id: 5,
    name: '바닐라라떼',
    price: 5500,
    description: '바닐라 시럽이 들어간 달콤한 라떼',
    imageUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=300&fit=crop&q=80&auto=format',
    options: [
      { id: 1, name: '샷 추가', price: 500 },
      { id: 2, name: '시럽 추가', price: 0 }
    ]
  },
  {
    id: 6,
    name: '카라멜마키아토',
    price: 6000,
    description: '카라멜 시럽과 우유의 달콤한 만남',
    imageUrl: 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400&h=300&fit=crop&q=80&auto=format',
    options: [
      { id: 1, name: '샷 추가', price: 500 },
      { id: 2, name: '시럽 추가', price: 0 }
    ]
  }
]

function App() {
  const [cart, setCart] = useState([])

  // 장바구니에 아이템 추가
  const addToCart = (menuItem, selectedOptions) => {
    const optionIds = selectedOptions.map(opt => opt.id).sort().join(',')
    const optionNames = selectedOptions.map(opt => opt.name).join(', ')
    const optionPrice = selectedOptions.reduce((sum, opt) => sum + opt.price, 0)
    
    const cartItem = {
      id: `${menuItem.id}-${optionIds}`,
      menuId: menuItem.id,
      menuName: menuItem.name,
      basePrice: menuItem.price,
      selectedOptions: selectedOptions,
      optionNames: optionNames,
      quantity: 1,
      totalPrice: menuItem.price + optionPrice
    }

    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === cartItem.id)
      if (existingItem) {
        return prevCart.map(item =>
          item.id === cartItem.id
            ? { ...item, quantity: item.quantity + 1, totalPrice: (item.basePrice + optionPrice) * (item.quantity + 1) }
            : item
        )
      }
      return [...prevCart, cartItem]
    })
  }

  // 장바구니 아이템 삭제
  const removeFromCart = (itemId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== itemId))
  }

  // 장바구니 아이템 수량 변경
  const updateCartQuantity = (itemId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(itemId)
      return
    }
    
    setCart(prevCart =>
      prevCart.map(item => {
        if (item.id === itemId) {
          const optionPrice = item.selectedOptions.reduce((optSum, opt) => optSum + opt.price, 0)
          return {
            ...item,
            quantity: newQuantity,
            totalPrice: (item.basePrice + optionPrice) * newQuantity
          }
        }
        return item
      })
    )
  }

  // 총액 계산
  const calculateTotal = () => {
    return cart.reduce((sum, item) => {
      const optionPrice = item.selectedOptions.reduce((optSum, opt) => optSum + opt.price, 0)
      return sum + (item.basePrice + optionPrice) * item.quantity
    }, 0)
  }

  // 주문 제출
  const handleOrder = () => {
    if (cart.length === 0) {
      alert('장바구니가 비어있습니다.')
      return
    }

    const orderData = {
      id: Date.now(), // 고유 ID 생성
      orderTime: new Date(),
      items: cart.map(item => ({
        menuId: item.menuId,
        menuName: item.menuName,
        options: item.selectedOptions,
        quantity: item.quantity,
        price: item.basePrice + item.selectedOptions.reduce((sum, opt) => sum + opt.price, 0)
      })),
      totalAmount: calculateTotal(),
      status: 'pending' // 초기 상태는 'pending'
    }

    // localStorage에 주문 저장
    try {
      const existingOrders = JSON.parse(localStorage.getItem('orders') || '[]')
      existingOrders.push(orderData)
      localStorage.setItem('orders', JSON.stringify(existingOrders))
      // 커스텀 이벤트 발생 (같은 탭에서 감지)
      window.dispatchEvent(new Event('ordersUpdated'))
    } catch (error) {
      console.error('주문 저장 실패:', error)
      alert('주문 저장에 실패했습니다. 다시 시도해주세요.')
      return
    }

    // 주문 완료 알림
    alert(`주문이 완료되었습니다!\n총 금액: ${calculateTotal().toLocaleString()}원`)
    setCart([])
  }

  return (
    <div className="app">
      <Header currentPage="order" />
      <main className="main-content">
        <div className="menu-section">
          <h2 className="section-title">메뉴</h2>
          <div className="menu-grid">
            {menuItems.map(item => (
              <MenuCard
                key={item.id}
                menuItem={item}
                onAddToCart={addToCart}
              />
            ))}
          </div>
        </div>
      </main>
      <ShoppingCart
        cart={cart}
        total={calculateTotal()}
        onOrder={handleOrder}
        onRemoveItem={removeFromCart}
        onUpdateQuantity={updateCartQuantity}
      />
    </div>
  )
}

export default App
