import { pool } from '../db'

async function main() {
  console.log('🔍 Verifying Purchase Order RBAC Permissions...\n')

  // Check permissions exist
  console.log('📝 Checking permissions...')
  const permissionsResult = await pool.query(
    `SELECT resource, action, description 
     FROM permissions 
     WHERE resource = 'purchase_orders' 
     ORDER BY action`
  )
  
  console.log(`✅ Found ${permissionsResult.rows.length} purchase order permissions:`)
  permissionsResult.rows.forEach((p: any) => {
    console.log(`   - ${p.resource}:${p.action} - ${p.description}`)
  })

  // Check role-permission assignments
  console.log('\n👥 Checking role-permission assignments...')
  const rolePermissionsResult = await pool.query(
    `SELECT r.name AS role_name, COUNT(p.id) AS permission_count
     FROM roles r
     LEFT JOIN role_permissions rp ON r.id = rp.role_id
     LEFT JOIN permissions p ON rp.permission_id = p.id AND p.resource = 'purchase_orders'
     GROUP BY r.name
     ORDER BY permission_count DESC`
  )

  console.log('✅ Permissions assigned to roles:')
  rolePermissionsResult.rows.forEach((r: any) => {
    console.log(`   - ${r.role_name}: ${r.permission_count} permissions`)
  })

  // Detailed breakdown by role
  console.log('\n📊 Detailed permissions by role:')
  const detailedResult = await pool.query(
    `SELECT r.name AS role_name, p.action
     FROM roles r
     LEFT JOIN role_permissions rp ON r.id = rp.role_id
     LEFT JOIN permissions p ON rp.permission_id = p.id AND p.resource = 'purchase_orders'
     WHERE p.id IS NOT NULL
     ORDER BY r.name, p.action`
  )

  let currentRole = ''
  detailedResult.rows.forEach((row: any) => {
    if (row.role_name !== currentRole) {
      currentRole = row.role_name
      console.log(`\n   ${row.role_name}:`)
    }
    console.log(`      ✓ purchase_orders:${row.action}`)
  })

  console.log('\n🎉 Verification complete!')
}

main()
  .catch((e) => {
    console.error('❌ Error verifying permissions:', e)
    process.exitCode = 1
  })
  .finally(() => pool.end())
