import { pool } from '../db'

async function checkSchema() {
  const client = await pool.connect()
  
  try {
    console.log('🔍 Checking RBAC table schemas...\n')

    // Check roles table
    const rolesSchema = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'roles'
      ORDER BY ordinal_position
    `)
    console.log('📋 Roles table columns:')
    console.table(rolesSchema.rows)

    // Check permissions table
    const permsSchema = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'permissions'
      ORDER BY ordinal_position
    `)
    console.log('\n📋 Permissions table columns:')
    console.table(permsSchema.rows)

    // Check role_permissions table
    const rpSchema = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'role_permissions'
      ORDER BY ordinal_position
    `)
    console.log('\n📋 Role_permissions table columns:')
    console.table(rpSchema.rows)

    // Show sample data
    const roles = await client.query('SELECT * FROM roles LIMIT 3')
    console.log('\n📋 Sample roles data:')
    console.table(roles.rows)

    const perms = await client.query(`SELECT * FROM permissions WHERE resource = 'quotes'`)
    console.log('\n📋 Quotes permissions:')
    console.table(perms.rows)

  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    client.release()
    process.exit(0)
  }
}

checkSchema()
