require('dotenv').config()

const fs = require('fs')
const path = require('path')
const { Client } = require('pg')

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
}

const dbName = process.env.DB_NAME || 'order_app'

async function ensureDatabase() {
  const client = new Client({ ...dbConfig, database: 'postgres' })
  await client.connect()

  try {
    const result = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [dbName],
    )

    if (result.rowCount === 0) {
      await client.query(`CREATE DATABASE "${dbName}"`)
      console.log(`Database "${dbName}" created.`)
    } else {
      console.log(`Database "${dbName}" already exists.`)
    }
  } finally {
    await client.end()
  }
}

async function applySchema() {
  const client = new Client({ ...dbConfig, database: dbName })
  await client.connect()

  try {
    const schemaPath = path.join(__dirname, 'schema.sql')
    const schemaSql = fs.readFileSync(schemaPath, 'utf8')
    await client.query(schemaSql)
    console.log('Schema applied successfully.')
  } finally {
    await client.end()
  }
}

async function main() {
  if (!process.env.DB_PASSWORD) {
    throw new Error('DB_PASSWORD is missing in .env')
  }

  await ensureDatabase()
  await applySchema()
  console.log('Database initialization complete.')
}

main().catch((err) => {
  console.error('Database initialization failed:')
  console.error(err.message)
  process.exit(1)
})
