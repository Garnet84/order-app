const { Pool } = require('pg')

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'order_app',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
})

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error', err)
})

async function query(text, params) {
  return pool.query(text, params)
}

async function checkConnection() {
  const result = await query('SELECT NOW() AS now')
  return result.rows[0].now
}

module.exports = {
  pool,
  query,
  checkConnection,
}
