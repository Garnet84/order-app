const express = require('express')
const { pool } = require('../db/pool')

const router = express.Router()

const STATUS_FLOW = {
  accepted: 'preparing',
  preparing: 'completed',
}

async function getOrderById(orderId, client = pool) {
  const orderResult = await client.query(
    `SELECT id, created_at AS "createdAt", status, total_amount AS "totalAmount"
     FROM orders
     WHERE id = $1`,
    [orderId],
  )

  if (orderResult.rowCount === 0) {
    return null
  }

  const itemsResult = await client.query(
    `SELECT menu_id AS "menuId",
            menu_name AS "menuName",
            quantity,
            options,
            unit_price AS "unitPrice",
            line_total AS "lineTotal"
     FROM order_items
     WHERE order_id = $1
     ORDER BY id ASC`,
    [orderId],
  )

  return {
    ...orderResult.rows[0],
    items: itemsResult.rows.map((item) => ({
      ...item,
      options: item.options || [],
    })),
  }
}

router.get('/', async (req, res, next) => {
  try {
    const ordersResult = await pool.query(
      `SELECT id FROM orders ORDER BY created_at DESC, id DESC`,
    )
    const orders = []
    for (const row of ordersResult.rows) {
      orders.push(await getOrderById(row.id))
    }
    res.json(orders)
  } catch (err) {
    next(err)
  }
})

router.get('/:id', async (req, res, next) => {
  const orderId = Number(req.params.id)
  if (!Number.isInteger(orderId)) {
    return res.status(400).json({ error: '잘못된 주문 ID입니다.' })
  }

  try {
    const order = await getOrderById(orderId)
    if (!order) {
      return res.status(404).json({ error: '주문을 찾을 수 없습니다.' })
    }
    res.json(order)
  } catch (err) {
    next(err)
  }
})

router.post('/', async (req, res, next) => {
  const items = req.body?.items

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: '주문 항목이 필요합니다.' })
  }

  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const preparedItems = []
    const stockUsage = {}

    for (const item of items) {
      const menuId = Number(item.menuId)
      const quantity = Number(item.quantity)
      const optionIds = Array.isArray(item.optionIds)
        ? item.optionIds.map(Number)
        : []

      if (!Number.isInteger(menuId) || !Number.isInteger(quantity) || quantity <= 0) {
        await client.query('ROLLBACK')
        return res.status(400).json({ error: '잘못된 주문 항목입니다.' })
      }

      const menuResult = await client.query(
        `SELECT id, name, price, stock
         FROM menus
         WHERE id = $1
         FOR UPDATE`,
        [menuId],
      )

      if (menuResult.rowCount === 0) {
        await client.query('ROLLBACK')
        return res.status(404).json({ error: '메뉴를 찾을 수 없습니다.', menuId })
      }

      const menu = menuResult.rows[0]
      stockUsage[menuId] = (stockUsage[menuId] || 0) + quantity

      let optionNames = []
      let optionExtra = 0

      if (optionIds.length > 0) {
        const optionsResult = await client.query(
          `SELECT id, name, price
           FROM options
           WHERE menu_id = $1 AND id = ANY($2::int[])`,
          [menuId, optionIds],
        )

        if (optionsResult.rowCount !== optionIds.length) {
          await client.query('ROLLBACK')
          return res.status(400).json({
            error: '잘못된 옵션이 포함되어 있습니다.',
            menuId,
          })
        }

        optionNames = optionsResult.rows.map((option) => option.name)
        optionExtra = optionsResult.rows.reduce(
          (sum, option) => sum + option.price,
          0,
        )
      }

      const unitPrice = menu.price + optionExtra
      preparedItems.push({
        menuId,
        menuName: menu.name,
        quantity,
        options: optionNames,
        unitPrice,
        lineTotal: unitPrice * quantity,
      })
    }

    for (const [menuId, quantity] of Object.entries(stockUsage)) {
      const stockResult = await client.query(
        'SELECT id, name, stock FROM menus WHERE id = $1 FOR UPDATE',
        [Number(menuId)],
      )
      const menu = stockResult.rows[0]
      if (menu.stock < quantity) {
        await client.query('ROLLBACK')
        return res.status(400).json({
          error: '재고가 부족합니다.',
          menuId: menu.id,
        })
      }
    }

    const totalAmount = preparedItems.reduce(
      (sum, item) => sum + item.lineTotal,
      0,
    )

    const orderResult = await client.query(
      `INSERT INTO orders (status, total_amount)
       VALUES ('accepted', $1)
       RETURNING id`,
      [totalAmount],
    )
    const orderId = orderResult.rows[0].id

    for (const item of preparedItems) {
      await client.query(
        `INSERT INTO order_items
          (order_id, menu_id, menu_name, quantity, options, unit_price, line_total)
         VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7)`,
        [
          orderId,
          item.menuId,
          item.menuName,
          item.quantity,
          JSON.stringify(item.options),
          item.unitPrice,
          item.lineTotal,
        ],
      )
    }

    for (const [menuId, quantity] of Object.entries(stockUsage)) {
      await client.query(
        `UPDATE menus
         SET stock = stock - $1
         WHERE id = $2`,
        [quantity, Number(menuId)],
      )
    }

    await client.query('COMMIT')

    const order = await getOrderById(orderId)
    res.status(201).json(order)
  } catch (err) {
    await client.query('ROLLBACK')
    next(err)
  } finally {
    client.release()
  }
})

router.patch('/:id/status', async (req, res, next) => {
  const orderId = Number(req.params.id)
  const nextStatus = req.body?.status

  if (!Number.isInteger(orderId)) {
    return res.status(400).json({ error: '잘못된 주문 ID입니다.' })
  }

  if (!['preparing', 'completed'].includes(nextStatus)) {
    return res.status(400).json({ error: '잘못된 주문 상태입니다.' })
  }

  try {
    const current = await pool.query(
      'SELECT id, status FROM orders WHERE id = $1',
      [orderId],
    )

    if (current.rowCount === 0) {
      return res.status(404).json({ error: '주문을 찾을 수 없습니다.' })
    }

    const currentStatus = current.rows[0].status
    if (STATUS_FLOW[currentStatus] !== nextStatus) {
      return res.status(400).json({
        error: '허용되지 않은 상태 변경입니다.',
        currentStatus,
        nextStatus,
      })
    }

    await pool.query('UPDATE orders SET status = $1 WHERE id = $2', [
      nextStatus,
      orderId,
    ])

    const order = await getOrderById(orderId)
    res.json(order)
  } catch (err) {
    next(err)
  }
})

module.exports = router
