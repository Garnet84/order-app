require('dotenv').config()

const { checkConnection, pool } = require('./pool')

async function main() {
  try {
    const dbTime = await checkConnection()
    const result = await pool.query(
      'SELECT current_database() AS db, current_user AS usr',
    )
    console.log(
      JSON.stringify(
        {
          ok: true,
          database: 'connected',
          dbName: result.rows[0].db,
          user: result.rows[0].usr,
          dbTime,
        },
        null,
        2,
      ),
    )
    await pool.end()
  } catch (err) {
    console.log(
      JSON.stringify(
        {
          ok: false,
          database: 'disconnected',
          error: err.message,
        },
        null,
        2,
      ),
    )
    process.exitCode = 1
    await pool.end().catch(() => {})
  }
}

main()
