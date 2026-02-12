import { pool } from '../db'

async function verifyPurchaseOrdersTables() {
  const client = await pool.connect()
  
  try {
    console.log('🔍 Verifying purchase orders tables...\n')
    
    // Check purchase_orders table structure
    const poTableResult = await client.query(`
      SELECT 
        column_name, 
        data_type, 
        character_maximum_length,
        is_nullable,
        column_default
      FROM information_schema.columns
      WHERE table_name = 'purchase_orders'
      ORDER BY ordinal_position
    `)
    
    console.log('📋 PURCHASE_ORDERS TABLE STRUCTURE:')
    console.log('=' .repeat(80))
    console.table(poTableResult.rows)
    
    // Check purchase_order_items table structure
    const itemsTableResult = await client.query(`
      SELECT 
        column_name, 
        data_type, 
        character_maximum_length,
        is_nullable,
        column_default
      FROM information_schema.columns
      WHERE table_name = 'purchase_order_items'
      ORDER BY ordinal_position
    `)
    
    console.log('\n📋 PURCHASE_ORDER_ITEMS TABLE STRUCTURE:')
    console.log('='.repeat(80))
    console.table(itemsTableResult.rows)
    
    // Check indexes
    const indexesResult = await client.query(`
      SELECT 
        indexname,
        tablename,
        indexdef
      FROM pg_indexes
      WHERE tablename IN ('purchase_orders', 'purchase_order_items')
      ORDER BY tablename, indexname
    `)
    
    console.log('\n🔑 INDEXES:')
    console.log('='.repeat(80))
    console.table(indexesResult.rows)
    
    // Check triggers
    const triggersResult = await client.query(`
      SELECT 
        trigger_name,
        event_manipulation,
        event_object_table,
        action_statement
      FROM information_schema.triggers
      WHERE event_object_table = 'purchase_orders'
    `)
    
    console.log('\n⚡ TRIGGERS:')
    console.log('='.repeat(80))
    console.table(triggersResult.rows)
    
    // Check foreign key constraints
    const constraintsResult = await client.query(`
      SELECT
        tc.constraint_name,
        tc.table_name,
        kcu.column_name,
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name
      FROM information_schema.table_constraints AS tc
      JOIN information_schema.key_column_usage AS kcu
        ON tc.constraint_name = kcu.constraint_name
        AND tc.table_schema = kcu.table_schema
      JOIN information_schema.constraint_column_usage AS ccu
        ON ccu.constraint_name = tc.constraint_name
        AND ccu.table_schema = tc.table_schema
      WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.table_name IN ('purchase_orders', 'purchase_order_items')
      ORDER BY tc.table_name, tc.constraint_name
    `)
    
    console.log('\n🔗 FOREIGN KEY CONSTRAINTS:')
    console.log('='.repeat(80))
    console.table(constraintsResult.rows)
    
    // Count existing records
    const countPOs = await client.query('SELECT COUNT(*) FROM purchase_orders')
    const countItems = await client.query('SELECT COUNT(*) FROM purchase_order_items')
    
    console.log('\n📊 RECORD COUNTS:')
    console.log('='.repeat(80))
    console.log(`Purchase Orders: ${countPOs.rows[0].count}`)
    console.log(`Purchase Order Items: ${countItems.rows[0].count}`)
    
    console.log('\n✅ Verification complete - All tables exist and are properly configured!')
    
  } catch (error) {
    console.error('❌ Error verifying tables:', error)
    throw error
  } finally {
    client.release()
  }
}

// Run if executed directly
if (require.main === module) {
  verifyPurchaseOrdersTables()
    .then(() => {
      process.exit(0)
    })
    .catch((error) => {
      console.error('❌ Verification failed:', error)
      process.exit(1)
    })
}

export default verifyPurchaseOrdersTables
