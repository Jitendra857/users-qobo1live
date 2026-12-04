/**
 * Safe Database Migration & Seed Runner for Qobo1live BDM / Global Portal
 * Usage:
 *   DATABASE_URL="postgresql://user:pass@host:5432/dbname" node scripts/apply-db-updates.js
 * Or place DATABASE_URL in ../../backend/.env and run:
 *   node scripts/apply-db-updates.js
 */
const fs = require('fs');
const path = require('path');

async function main() {
    // Load pg and dotenv from backend/node_modules if not installed locally
    const backendNodeModules = path.resolve(__dirname, '../../backend/node_modules');
    const { Client } = require(require.resolve('pg', { paths: [__dirname, backendNodeModules] }));
    const dotenv = require(require.resolve('dotenv', { paths: [__dirname, backendNodeModules] }));

    if (!process.env.DATABASE_URL) {
        const backendEnv = path.resolve(__dirname, '../../backend/.env');
        if (fs.existsSync(backendEnv)) {
            dotenv.config({ path: backendEnv });
        }
    }

    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) {
        console.error('ERROR: DATABASE_URL is not set. Pass DATABASE_URL env var or configure backend/.env');
        process.exit(1);
    }

    const client = new Client({
        connectionString: dbUrl,
        ssl: dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1') ? false : { rejectUnauthorized: false },
    });

    await client.connect();
    console.log('Connected to PostgreSQL successfully.');

    const sqlFiles = ['01_bdm_portal_schema.sql', '02_seed_bdm_defaults.sql'];
    for (const file of sqlFiles) {
        const filePath = path.join(__dirname, file);
        const sql = fs.readFileSync(filePath, 'utf8');
        console.log(`Applying ${file}...`);
        await client.query(sql);
        console.log(`Applied ${file} successfully.`);
    }

    await client.end();
    console.log('All BDM Portal database updates completed safely.');
}

main().catch((err) => {
    console.error('Database update failed:', err);
    process.exit(1);
});
