/**
 * Read-Only PostgreSQL Backup Script (No pg_dump required)
 * Usage:
 *   DATABASE_URL="postgresql://user:pass@127.0.0.1:5432/qobo1live-prod" node scripts/backup-db.js
 */
const fs = require('fs');
const path = require('path');

function escapeSqlLiteral(val) {
    if (val === null || val === undefined) return 'NULL';
    if (typeof val === 'number' || typeof val === 'bigint') return String(val);
    if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
    if (val instanceof Date) return `'${val.toISOString()}'`;
    if (Buffer.isBuffer(val)) return `'\\x${val.toString('hex')}'::bytea`;
    if (Array.isArray(val)) {
        if (val.length === 0) return 'ARRAY[]::text[]';
        const items = val.map((v) =>
            v === null ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`
        );
        return `ARRAY[${items.join(',')}]`;
    }
    if (typeof val === 'object') {
        return `'${JSON.stringify(val).replace(/'/g, "''")}'::jsonb`;
    }
    return `'${String(val).replace(/'/g, "''")}'`;
}

async function main() {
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
        console.error('ERROR: DATABASE_URL is not set.');
        process.exit(1);
    }

    const client = new Client({
        connectionString: dbUrl,
        ssl: dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1') ? false : { rejectUnauthorized: false },
    });

    await client.connect();
    console.log('Connected to PostgreSQL (Read-Only Backup Mode)...');

    const tablesRes = await client.query(`
        SELECT tablename
        FROM pg_tables
        WHERE schemaname = 'public'
        ORDER BY tablename;
    `);

    const backupDir = process.env.BACKUP_DIR || path.resolve(__dirname, '../../..', 'Qobo1Live-Database-Backup');
    fs.mkdirSync(backupDir, { recursive: true });

    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const sqlPath = path.join(backupDir, `qobo1live_backup_${stamp}.sql`);
    const jsonPath = path.join(backupDir, `qobo1live_backup_${stamp}.json`);

    const jsonDump = {};
    const sqlLines = [
        `-- Qobo1live Read-Only Backup generated at ${new Date().toISOString()}`,
        'BEGIN;',
        '',
    ];

    for (const row of tablesRes.rows) {
        const table = row.tablename;
        const dataRes = await client.query(`SELECT * FROM "public"."${table}"`);
        jsonDump[table] = dataRes.rows;

        if (dataRes.rows.length > 0) {
            const cols = Object.keys(dataRes.rows[0]).map((c) => `"${c}"`).join(', ');
            sqlLines.push(`-- Table: ${table} (${dataRes.rows.length} rows)`);
            for (const r of dataRes.rows) {
                const vals = Object.values(r).map(escapeSqlLiteral).join(', ');
                sqlLines.push(`INSERT INTO "public"."${table}" (${cols}) VALUES (${vals}) ON CONFLICT DO NOTHING;`);
            }
            sqlLines.push('');
        }
        console.log(`Backed up ${table}: ${dataRes.rows.length} rows`);
    }

    sqlLines.push('COMMIT;');
    fs.writeFileSync(sqlPath, sqlLines.join('\n'), 'utf8');
    fs.writeFileSync(jsonPath, JSON.stringify(jsonDump, null, 2), 'utf8');

    await client.end();
    console.log('\nBackup completed successfully:');
    console.log('SQL :', sqlPath);
    console.log('JSON:', jsonPath);
}

main().catch((err) => {
    console.error('Backup failed:', err.message || err);
    process.exit(1);
});
