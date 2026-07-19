const path = require('path')
const express = require('express')
const cors = require('cors')
const { checkConnection } = require('./db/pool')
const menusRouter = require('./routes/menus')
const ordersRouter = require('./routes/orders')

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, '../public')))

app.get('/', (req, res) => {
  res.json({
    ok: true,
    message: 'COZY API server',
    health: '/api/health',
    menus: '/api/menus',
    orders: '/api/orders',
  })
})

app.get('/api/health', async (req, res) => {
  try {
    const dbTime = await checkConnection()
    res.json({
      ok: true,
      message: 'COZY server is running',
      database: 'connected',
      dbTime,
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({
      ok: false,
      message: 'COZY server is running',
      database: 'disconnected',
      error: '데이터베이스에 연결할 수 없습니다.',
    })
  }
})

app.use('/api/menus', menusRouter)
app.use('/api/orders', ordersRouter)

app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' })
})

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: '서버 내부 오류가 발생했습니다.' })
})

module.exports = app
