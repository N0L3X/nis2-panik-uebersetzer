const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://sisenqbttzidvbcnshhe.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNpc2VucWJ0dHppZHZiY25zaGhlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDY1MTUyMywiZXhwIjoyMDkwMjI3NTIzfQ.y2U9C39LHCOPbvH32_cCoPwOK_BJ8eyH7lnvStalSYs';
const supabase = createClient(supabaseUrl, supabaseKey);

async function manageAdmin() {
  const email = 'admin@nis2-panik.de';
  console.log(`Checking status for ${email}...`);

  // 1. Get current profile
  const { data: profile, error: getError } = await supabase
    .from('profiles')
    .select('*')
    .eq('email', email)
    .single();

  if (getError && getError.code !== 'PGRST116') {
     console.error('Error fetching profile:', getError);
     return;
  }

  if (!profile) {
    console.log('Profile not found. Creating new admin profile...');
    const { data: inserted, error: insertError } = await supabase
      .from('profiles')
      .insert({
        email: email,
        subscription_tier: 'compliance_flat'
      })
      .select();

    if (insertError) {
      console.error('Error creating profile:', insertError);
    } else {
      console.log('Created:', inserted);
    }
  } else {
    console.log('Profile found. Updating subscription tier...');
    const { data: updated, error: updateError } = await supabase
      .from('profiles')
      .update({
        subscription_tier: 'compliance_flat'
      })
      .eq('email', email)
      .select();

    if (updateError) {
      console.error('Error updating profile:', updateError);
    } else {
      console.log('Updated:', updated);
    }
  }
}

manageAdmin();
