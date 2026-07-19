import { describe, expect, it } from 'vitest'
import {
  formatCartLabel,
  getCartTotal,
  mergeCartItem,
  removeCartItem,
  updateCartQuantity,
} from './cart'

describe('mergeCartItem', () => {
  it('같은 메뉴+옵션이면 수량을 합친다', () => {
    const cart = [
      {
        menuId: 1,
        name: '아메리카노(ICE)',
        options: ['샷 추가'],
        optionIds: [1],
        unitPrice: 4500,
        quantity: 1,
      },
    ]

    const next = mergeCartItem(cart, {
      menuId: 1,
      name: '아메리카노(ICE)',
      options: ['샷 추가'],
      optionIds: [1],
      unitPrice: 4500,
      quantity: 1,
    })

    expect(next).toHaveLength(1)
    expect(next[0].quantity).toBe(2)
  })

  it('옵션이 다르면 새 항목으로 추가한다', () => {
    const cart = [
      {
        menuId: 1,
        name: '아메리카노(ICE)',
        options: [],
        optionIds: [],
        unitPrice: 4000,
        quantity: 1,
      },
    ]

    const next = mergeCartItem(cart, {
      menuId: 1,
      name: '아메리카노(ICE)',
      options: ['샷 추가'],
      optionIds: [1],
      unitPrice: 4500,
      quantity: 1,
    })

    expect(next).toHaveLength(2)
  })
})

describe('cart quantity helpers', () => {
  const item = {
    menuId: 2,
    name: '아메리카노(HOT)',
    options: [],
    optionIds: [],
    unitPrice: 4000,
    quantity: 2,
  }
  const cart = [item]

  it('수량을 변경한다', () => {
    const next = updateCartQuantity(cart, item, 3)
    expect(next[0].quantity).toBe(3)
  })

  it('수량이 0이 되면 항목을 제거한다', () => {
    const next = updateCartQuantity(cart, item, 0)
    expect(next).toHaveLength(0)
  })

  it('항목을 삭제한다', () => {
    const next = removeCartItem(cart, item)
    expect(next).toHaveLength(0)
  })

  it('총 금액을 계산한다', () => {
    expect(getCartTotal(cart)).toBe(8000)
  })

  it('장바구니 라벨에 x를 사용한다', () => {
    expect(formatCartLabel(item)).toBe('아메리카노(HOT) x 2')
  })
})
