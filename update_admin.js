const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://sisenqbttzidvbcnshhe.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNpc2VucWJ0dHppZHZiY25zaGhlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDY1MTUyMywiZXhwIjoyMDkwMjI3NTIzfQ.y2U9C39LHCOPbvH32_cCoPwOK_BJ8eyH7lnvStalSYs';
const supabase = createClient(supabaseUrl, supabaseKey);

async function updateAdmin() {
  console.log('Updating admin@dc-infosec.de status...');
  const { data, error } = await supabase
    .from('profiles')
    .update({ 
      subscription_tier: 'compliance_flat', 
      is_admin: true 
    })
    .eq('email', 'admin@dc-infosec.de')
    .select();

  if (error) {
    console.error('Error updating profile:', error);
  } else {
    console.log('Update successful:', JSON.stringify(data, null, 2));
  }
}

updateAdmin();
