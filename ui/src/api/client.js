const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000'

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  let data = null
  const text = await response.text()
  if (text) {
    data = JSON.parse(text)
  }

  if (!response.ok) {
    const error = new Error(data?.error || '요청에 실패했습니다.')
    error.status = response.status
    error.data = data
    throw error
  }

  return data
}

export function getImageUrl(imageUrl) {
  if (!imageUrl) return ''
  if (imageUrl.startsWith('http')) return imageUrl
  return `${API_BASE}${imageUrl}`
}

export function fetchMenus() {
  return request('/api/menus')
}

export function createOrder(items) {
  return request('/api/orders', {
    method: 'POST',
    body: JSON.stringify({ items }),
  })
}

export function fetchOrders() {
  return request('/api/orders')
}

export function updateOrderStatus(orderId, status) {
  return request(`/api/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export function updateMenuStock(menuId, delta) {
  return request(`/api/menus/${menuId}/stock`, {
    method: 'PATCH',
    body: JSON.stringify({ delta }),
  })
}

export function normalizeOrder(order) {
  return {
    id: order.id,
    createdAt: order.createdAt,
    status: order.status,
    totalAmount: order.totalAmount,
    items: (order.items || []).map((item) => ({
      menuId: item.menuId,
      name: item.menuName || item.name,
      options: item.options || [],
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
  }
}
