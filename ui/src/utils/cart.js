export function sameOptions(a = [], b = []) {
  const left = [...a].sort().join('|')
  const right = [...b].sort().join('|')
  return left === right
}

export function sameCartItem(a, b) {
  if (a.menuId !== b.menuId) return false
  if (a.optionIds && b.optionIds) {
    return sameOptions(
      a.optionIds.map(String),
      b.optionIds.map(String),
    )
  }
  return sameOptions(a.options, b.options)
}

export function formatCartLabel(item) {
  if (item.options.length === 0) {
    return `${item.name} x ${item.quantity}`
  }
  return `${item.name} (${item.options.join(', ')}) x ${item.quantity}`
}

export function getCartQuantityByMenu(cart, menuId) {
  return cart
    .filter((item) => item.menuId === menuId)
    .reduce((sum, item) => sum + item.quantity, 0)
}

export function mergeCartItem(cart, item) {
  const index = cart.findIndex((cartItem) => sameCartItem(cartItem, item))

  if (index === -1) {
    return [...cart, { ...item, quantity: item.quantity ?? 1 }]
  }

  return cart.map((cartItem, i) =>
    i === index
      ? { ...cartItem, quantity: cartItem.quantity + (item.quantity ?? 1) }
      : cartItem,
  )
}

export function updateCartQuantity(cart, targetItem, quantity) {
  if (quantity <= 0) {
    return cart.filter((item) => !sameCartItem(item, targetItem))
  }

  return cart.map((item) =>
    sameCartItem(item, targetItem) ? { ...item, quantity } : item,
  )
}

export function removeCartItem(cart, targetItem) {
  return cart.filter((item) => !sameCartItem(item, targetItem))
}

export function getCartTotal(cart) {
  return cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
}
