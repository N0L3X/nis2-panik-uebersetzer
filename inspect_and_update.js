const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://sisenqbttzidvbcnshhe.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNpc2VucWJ0dHppZHZiY25zaGhlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDY1MTUyMywiZXhwIjoyMDkwMjI3NTIzfQ.y2U9C39LHCOPbvH32_cCoPwOK_BJ8eyH7lnvStalSYs';
const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  console.log('--- Database Audit ---');
  const { data: sample, error: fetchError } = await supabase.from('profiles').select('*').limit(1);
  if (fetchError) {
    console.error('Fetch Error:', fetchError);
    return;
  }
  
  const columns = Object.keys(sample[0]);
  console.log('Current columns:', columns);

  const updateData = {
    // Dynamically check columns before updating
    subscription_tier: columns.includes('subscription_tier') ? 'compliance_flat' : undefined,
    // Add is_admin if it exists, else skip
    ...(columns.includes('is_admin') ? { is_admin: true } : {})
  };

  console.log('Applying update for admin@nis2-panik.de:', updateData);
  const { data: updated, error: updateError } = await supabase
    .from('profiles')
    .update(updateData)
    .eq('email', 'admin@nis2-panik.de')
    .select();

  if (updateError) {
    console.error('Update Error:', updateError);
  } else {
    console.log('Result:', JSON.stringify(updated, null, 2));
  }
}

run();
