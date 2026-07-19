require('dotenv').config()

const app = require('./app')
const { checkConnection } = require('./db/pool')

const PORT = process.env.PORT || 3000

async function start() {
  try {
    const dbTime = await checkConnection()
    console.log(`PostgreSQL connected (${dbTime.toISOString?.() ?? dbTime})`)
  } catch (err) {
    console.error('Failed to connect to PostgreSQL:', err.message)
    process.exit(1)
  }

  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`)
  })
}

start()
