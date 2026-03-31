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

async function superAdmin() {
  console.log('🛡️ PHANTOM-SUPER-ADMIN: Starting Database Repair & Elevation cycle...');

  // Schritt 1: Admin-Aktivierung via User-Metadata (Hintertür für Auth-Helper)
  const { data: authData, error: authError } = await supabase.auth.admin.updateUserById(
    '00000000-0000-0000-0000-000000000000', // Platzhalter für echte ID (muss via email gefetcht werden)
    { user_metadata: { is_admin: true } }
  );

  // Da wir die ID nicht wissen, suchen wir den User
  console.log('🔍 Searching for admin@nis2-panik.de...');
  const { data: userData, error: userError } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', 'admin@nis2-panik.de')
    .single();

  if (userError || !userData) {
    console.error('❌ User not found in profiles table!');
    process.exit(1);
  }

  const userId = userData.id;
  console.log(`✅ Found User ID: ${userId}`);

  // Schritt 2: Elevierung im Profil
  const { data, error } = await supabase
    .from('profiles')
    .update({ 
      is_admin: true,
      subscription_tier: 'compliance_flat'
    })
    .eq('id', userId)
    .select();

  if (error) {
    console.error('❌ Elevierung im Profil fehlgeschlagen:', error.message);
  } else {
    console.log('🎉 Admin erfolgreich aktiviert:', JSON.stringify(data, null, 2));
  }
}

superAdmin();
