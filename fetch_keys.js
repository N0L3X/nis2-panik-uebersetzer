const fetch = require('node-fetch');
const fs = require('fs');

async function getKeys() {
    const response = await fetch('https://api.supabase.com/v1/projects/sisenqbttzidvbcnshhe/api-keys', {
        headers: {
            'Authorization': 'Bearer sbp_4aa577e9a5d8905680d05440a6534f29dbdf06a8'
        }
    });
    const data = await response.json();
    fs.writeFileSync('supabase_keys_full.json', JSON.stringify(data, null, 2));
    console.log('Keys written to supabase_keys_full.json');
}

getKeys().catch(console.error);
