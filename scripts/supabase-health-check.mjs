import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("❌ Environment variables NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY missing!");
  process.exit(1);
}

console.log(`🔍 Checking connection to: ${supabaseUrl}`);
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkConfig() {
  try {
    // 1. Check Auth / Basic API link
    const { data: health, error: healthError } = await supabase.from('quick_checks').select('count', { count: 'exact', head: true });
    
    if (healthError) {
      console.error("❌ Database Connection Error:", healthError.message);
      return false;
    }
    
    console.log("✅ Remote Connection Successful!");
    console.log(`✅ Table 'quick_checks' is accessible. Current record count head-check passed.`);
    
    // 2. Check if we can reach the REST API directly
    const response = await fetch(`${supabaseUrl}/rest/v1/`, {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`
      }
    });
    
    if (response.ok) {
        console.log("✅ PostgREST API is healthy and reachable.");
    } else {
        console.warn("⚠️ PostgREST reached but returned status:", response.status);
    }

    return true;
  } catch (err) {
    console.error("❌ Unexpected Error during health check:", err.message);
    return false;
  }
}

checkConfig().then(success => {
  if (success) {
    console.log("\n✨ Supabase Configuration: VERIFIED (Remote)");
    console.log("💡 Reminder: The 'Docker Errors' in CLI are normal if Docker is not installed locally.");
  } else {
    process.exit(1);
  }
});
