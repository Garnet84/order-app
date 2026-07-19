require('dotenv').config()

const { pool } = require('./pool')

const MENUS = [
  {
    name: '아메리카노(ICE)',
    description: '시원하고 깔끔한 아이스 아메리카노',
    price: 4000,
    imageUrl: '/images/americano-ice.jpg',
    stock: 10,
    options: [
      { name: '샷 추가', price: 500 },
      { name: '시럽 추가', price: 0 },
    ],
  },
  {
    name: '아메리카노(HOT)',
    description: '따뜻하고 진한 핫 아메리카노',
    price: 4000,
    imageUrl: '/images/americano-hot.jpg',
    stock: 10,
    options: [
      { name: '샷 추가', price: 500 },
      { name: '시럽 추가', price: 0 },
    ],
  },
  {
    name: '카페라떼',
    description: '부드러운 우유와 에스프레소의 조화',
    price: 5000,
    imageUrl: '/images/cafe-latte.jpg',
    stock: 10,
    options: [
      { name: '샷 추가', price: 500 },
      { name: '시럽 추가', price: 0 },
    ],
  },
]

async function seed() {
  const client = await pool.connect()

  try {
    const existing = await client.query('SELECT COUNT(*)::int AS count FROM menus')
    if (existing.rows[0].count > 0) {
      console.log('Menus already seeded. Skip.')
      return
    }

    await client.query('BEGIN')

    for (const menu of MENUS) {
      const menuResult = await client.query(
        `INSERT INTO menus (name, description, price, image_url, stock)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id`,
        [menu.name, menu.description, menu.price, menu.imageUrl, menu.stock],
      )
      const menuId = menuResult.rows[0].id

      for (const option of menu.options) {
        await client.query(
          `INSERT INTO options (menu_id, name, price)
           VALUES ($1, $2, $3)`,
          [menuId, option.name, option.price],
        )
      }
    }

    await client.query('COMMIT')
    console.log('Seed data inserted successfully.')
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
    await pool.end()
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err.message)
  process.exit(1)
})
