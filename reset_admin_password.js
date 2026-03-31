const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseKey) {
  console.error('Service Role Key missing!');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function resetAdmin() {
  console.log('🛡️ PHANTOM-ADMIN-AUTH: Starting secure credential reset...');
  
  const email = 'admin@nis2-panik.de';
  const password = 'PhantomAdmin2026!';

  // 1. Suche den User
  const { data: users, error: listError } = await supabase.auth.admin.listUsers();
  const adminUser = users?.users?.find(u => u.email === email);

  if (adminUser) {
    console.log(`✅ Found existing admin: ${adminUser.id}. Updating password...`);
    const { error: updateError } = await supabase.auth.admin.updateUserById(
      adminUser.id,
      { password }
    );
    if (updateError) console.error('❌ Update failed:', updateError.message);
    else console.log('🎉 Password successfully reset to: PhantomAdmin2026!');
  } else {
    console.log('🔍 Admin not found. Creating new administrative account...');
    const { error: createError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { is_admin: true }
    });
    if (createError) console.error('❌ Creation failed:', createError.message);
    else console.log('🎉 Admin account created with password: PhantomAdmin2026!');
  }
}

resetAdmin();
