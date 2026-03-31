const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://sisenqbttzizdvbcnshhe.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseKey) {
  console.error('Service Role Key missing!');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function manageAdmin() {
  console.log('🛡️ PHANTOM-ADMIN-SETUP: Elevating admin@nis2-panik.de...');

  // 1. Spalte hinzufügen (Falls möglich via RPC oder direkten Update-Versuch zur Schema-Validierung)
  // Da JS-Client kein DDL kann, versuchen wir den Update und fangen den Fehler für die Doku.
  
  const { data, error } = await supabase
    .from('profiles')
    .update({ 
      is_admin: true,
      subscription_tier: 'compliance_flat'
    })
    .eq('email', 'admin@nis2-panik.de')
    .select();

  if (error) {
    console.error('❌ Fehler bei der Elevierung:', error.message);
    if (error.message.includes('column')) {
      console.log('💡 HINWEIS: Bitte führe folgendes SQL in deinem Supabase-Dashboard aus:');
      console.log('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_admin boolean DEFAULT false;');
      console.log('ALTER TABLE profiles ADD COLUMN IF NOT EXISTS subscription_tier text DEFAULT \'free\';');
    }
  } else {
    console.log('✅ Admin erfolgreich aktiviert:', JSON.stringify(data, null, 2));
  }
}

manageAdmin();
