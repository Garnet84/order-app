export function sameOptions(a, b) {
  const left = [...a].sort().join('|')
  const right = [...b].sort().join('|')
  return left === right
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
  const index = cart.findIndex(
    (cartItem) =>
      cartItem.menuId === item.menuId &&
      sameOptions(cartItem.options, item.options),
  )

  if (index === -1) {
    return [...cart, { ...item, quantity: item.quantity ?? 1 }]
  }

  return cart.map((cartItem, i) =>
    i === index
      ? { ...cartItem, quantity: cartItem.quantity + (item.quantity ?? 1) }
      : cartItem,
  )
}

export function updateCartQuantity(cart, menuId, options, quantity) {
  if (quantity <= 0) {
    return cart.filter(
      (item) =>
        !(item.menuId === menuId && sameOptions(item.options, options)),
    )
  }

  return cart.map((item) =>
    item.menuId === menuId && sameOptions(item.options, options)
      ? { ...item, quantity }
      : item,
  )
}

export function removeCartItem(cart, menuId, options) {
  return cart.filter(
    (item) => !(item.menuId === menuId && sameOptions(item.options, options)),
  )
}

export function getCartTotal(cart) {
  return cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
}
