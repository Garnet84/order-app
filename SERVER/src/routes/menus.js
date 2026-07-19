const express = require('express')
const { pool } = require('../db/pool')

const router = express.Router()

async function getMenusWithOptions() {
  const menusResult = await pool.query(
    `SELECT id, name, description, price, image_url AS "imageUrl", stock
     FROM menus
     ORDER BY id ASC`,
  )

  const optionsResult = await pool.query(
    `SELECT id, menu_id AS "menuId", name, price
     FROM options
     ORDER BY id ASC`,
  )

  const optionsByMenu = {}
  for (const option of optionsResult.rows) {
    if (!optionsByMenu[option.menuId]) {
      optionsByMenu[option.menuId] = []
    }
    optionsByMenu[option.menuId].push({
      id: option.id,
      name: option.name,
      price: option.price,
    })
  }

  return menusResult.rows.map((menu) => ({
    ...menu,
    options: optionsByMenu[menu.id] || [],
  }))
}

router.get('/', async (req, res, next) => {
  try {
    const menus = await getMenusWithOptions()
    res.json(menus)
  } catch (err) {
    next(err)
  }
})

router.patch('/:id/stock', async (req, res, next) => {
  const menuId = Number(req.params.id)
  const { delta, stock } = req.body ?? {}

  if (!Number.isInteger(menuId)) {
    return res.status(400).json({ error: '잘못된 메뉴 ID입니다.' })
  }

  try {
    let nextStock

    if (typeof stock === 'number') {
      nextStock = Math.max(0, Math.trunc(stock))
    } else if (typeof delta === 'number') {
      const current = await pool.query(
        'SELECT stock FROM menus WHERE id = $1',
        [menuId],
      )
      if (current.rowCount === 0) {
        return res.status(404).json({ error: '메뉴를 찾을 수 없습니다.' })
      }
      nextStock = Math.max(0, current.rows[0].stock + Math.trunc(delta))
    } else {
      return res.status(400).json({ error: 'stock 또는 delta가 필요합니다.' })
    }

    const result = await pool.query(
      `UPDATE menus
       SET stock = $1
       WHERE id = $2
       RETURNING id, name, description, price, image_url AS "imageUrl", stock`,
      [nextStock, menuId],
    )

    if (result.rowCount === 0) {
      return res.status(404).json({ error: '메뉴를 찾을 수 없습니다.' })
    }

    res.json(result.rows[0])
  } catch (err) {
    next(err)
  }
})

module.exports = router
module.exports.getMenusWithOptions = getMenusWithOptions
