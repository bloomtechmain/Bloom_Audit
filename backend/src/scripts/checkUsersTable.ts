import { pool } from '../db'

async function checkUsersTable() {
  const client = await pool.connect()
  
  try {
    console.log('🔍 Checking users table structure...\n')
    
    // Check users table structure
    const usersTableResult = await client.query(`
      SELECT 
        column_name, 
        data_type, 
        character_maximum_length,
        is_nullable,
        column_default
      FROM information_schema.columns
      WHERE table_name = 'users'
      ORDER BY ordinal_position
    `)
    
    console.log('📋 USERS TABLE STRUCTURE:')
    console.log('='.repeat(80))
    console.table(usersTableResult.rows)
    
    // Get sample user data
    const sampleUsers = await client.query('SELECT * FROM users LIMIT 3')
    console.log('\n👤 SAMPLE USERS:')
    console.log('='.repeat(80))
    console.table(sampleUsers.rows)
    
  } catch (error) {
    console.error('❌ Error checking users table:', error)
    throw error
  } finally {
    client.release()
  }
}

// Run if executed directly
if (require.main === module) {
  checkUsersTable()
    .then(() => {
      process.exit(0)
    })
    .catch((error) => {
      console.error('❌ Check failed:', error)
      process.exit(1)
    })
}

export default checkUsersTable
