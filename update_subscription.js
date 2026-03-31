const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://sisenqbttzidvbcnshhe.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNpc2VucWJ0dHppZHZiY25zaGhlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDY1MTUyMywiZXhwIjoyMDkwMjI3NTIzfQ.y2U9C39LHCOPbvH32_cCoPwOK_BJ8eyH7lnvStalSYs';
const supabase = createClient(supabaseUrl, supabaseKey);

async function updateSubscription() {
  const email = 'admin@dc-infosec.de';
  console.log(`Setting ${email} to Compliance-Flat...`);

  // Try updating only subscription_tier first
  const { data, error } = await supabase
    .from('profiles')
    .update({ 
      subscription_tier: 'compliance_flat'
    })
    .eq('email', email)
    .select();

  if (error) {
    if (error.message.includes('subscription_tier')) {
      console.log('subscription_tier column not found. Checking table schema...');
      const { data: sample } = await supabase.from('profiles').select('*').limit(1);
      console.log('Columns available:', Object.keys(sample?.[0] || {}));
    } else {
      console.error('Update Error:', error);
    }
  } else {
    console.log('Update successful:', JSON.stringify(data, null, 2));
  }
}

updateSubscription();
