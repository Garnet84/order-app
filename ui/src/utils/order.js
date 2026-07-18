export function getRequiredStock(cartItems) {
  const required = {}
  for (const item of cartItems) {
    required[item.menuId] = (required[item.menuId] || 0) + item.quantity
  }
  return required
}

export function validateOrderStock(cartItems, inventory) {
  const required = getRequiredStock(cartItems)

  for (const [menuId, quantity] of Object.entries(required)) {
    const stockItem = inventory.find((item) => item.menuId === Number(menuId))
    if (!stockItem || stockItem.stock < quantity) {
      return {
        ok: false,
        message: `${stockItem?.name ?? '메뉴'} 재고가 부족합니다.`,
      }
    }
  }

  return { ok: true, required }
}

export function deductInventory(inventory, required) {
  return inventory.map((item) => {
    const used = required[item.menuId] || 0
    return used ? { ...item, stock: item.stock - used } : item
  })
}

export function createOrder(cartItems, orderId, createdAt = new Date()) {
  const totalAmount = cartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  )

  return {
    id: orderId,
    createdAt:
      createdAt instanceof Date ? createdAt.toISOString() : createdAt,
    status: 'accepted',
    items: cartItems.map((item) => ({ ...item })),
    totalAmount,
  }
}

export function updateOrderStatus(orders, orderId, nextStatus) {
  return orders.map((order) =>
    order.id === orderId ? { ...order, status: nextStatus } : order,
  )
}

export function getRemainingStock(inventory, cart, menuId) {
  const stockItem = inventory.find((item) => item.menuId === menuId)
  if (!stockItem) return 0
  const inCart = cart
    .filter((item) => item.menuId === menuId)
    .reduce((sum, item) => sum + item.quantity, 0)
  return Math.max(0, stockItem.stock - inCart)
}
