import { describe, expect, it } from 'vitest'
import {
  createOrder,
  deductInventory,
  getRemainingStock,
  updateOrderStatus,
  validateOrderStock,
} from './order'
import { getNextOrderAction, getStockStatus } from './format'

const inventory = [
  { menuId: 1, name: '아메리카노(ICE)', stock: 10 },
  { menuId: 2, name: '아메리카노(HOT)', stock: 2 },
]

describe('validateOrderStock / deductInventory', () => {
  it('재고가 충분하면 통과한다', () => {
    const cart = [
      {
        menuId: 1,
        name: '아메리카노(ICE)',
        options: [],
        unitPrice: 4000,
        quantity: 1,
      },
    ]
    const result = validateOrderStock(cart, inventory)
    expect(result.ok).toBe(true)
  })

  it('재고가 부족하면 실패한다', () => {
    const cart = [
      {
        menuId: 2,
        name: '아메리카노(HOT)',
        options: [],
        unitPrice: 4000,
        quantity: 3,
      },
    ]
    const result = validateOrderStock(cart, inventory)
    expect(result.ok).toBe(false)
    expect(result.message).toContain('재고가 부족')
  })

  it('주문 수량만큼 재고를 차감한다', () => {
    const required = { 1: 2, 2: 1 }
    const next = deductInventory(inventory, required)
    expect(next.find((item) => item.menuId === 1).stock).toBe(8)
    expect(next.find((item) => item.menuId === 2).stock).toBe(1)
  })
})

describe('createOrder / updateOrderStatus', () => {
  it('주문은 주문 접수(accepted) 상태로 생성된다', () => {
    const order = createOrder(
      [
        {
          menuId: 1,
          name: '아메리카노(ICE)',
          options: ['샷 추가'],
          unitPrice: 4500,
          quantity: 1,
        },
        {
          menuId: 2,
          name: '아메리카노(HOT)',
          options: [],
          unitPrice: 4000,
          quantity: 2,
        },
      ],
      1,
      '2024-07-31T13:00:00.000Z',
    )

    expect(order.status).toBe('accepted')
    expect(order.totalAmount).toBe(12500)
  })

  it('주문 상태가 단계적으로 변경된다', () => {
    const orders = [{ id: 1, status: 'accepted' }]
    const preparing = updateOrderStatus(orders, 1, 'preparing')
    expect(preparing[0].status).toBe('preparing')
    expect(getNextOrderAction('preparing').label).toBe('제조 완료')

    const completed = updateOrderStatus(preparing, 1, 'completed')
    expect(completed[0].status).toBe('completed')
    expect(getNextOrderAction('completed')).toBeNull()
  })
})

describe('stock helpers', () => {
  it('재고 상태를 반환한다', () => {
    expect(getStockStatus(10).label).toBe('정상')
    expect(getStockStatus(4).label).toBe('주의')
    expect(getStockStatus(0).label).toBe('품절')
  })

  it('장바구니를 반영한 남은 재고를 계산한다', () => {
    const cart = [
      {
        menuId: 2,
        name: '아메리카노(HOT)',
        options: [],
        unitPrice: 4000,
        quantity: 1,
      },
    ]
    expect(getRemainingStock(inventory, cart, 2)).toBe(1)
    expect(getRemainingStock(inventory, cart, 1)).toBe(10)
  })
})
