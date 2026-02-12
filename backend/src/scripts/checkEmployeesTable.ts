import { pool } from '../db'

async function checkEmployeesTable() {
  const client = await pool.connect()
  
  try {
    console.log('🔍 Checking employees table schema...\n')

    // Check employees table columns
    const schema = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'employees'
      ORDER BY ordinal_position
    `)
    console.log('📋 Employees table columns:')
    console.table(schema.rows)

    // Show sample data
    const sample = await client.query('SELECT * FROM employees LIMIT 3')
    console.log('\n📋 Sample employees data:')
    console.table(sample.rows)

  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    client.release()
    process.exit(0)
  }
}

checkEmployeesTable()
