import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initializeDatabase() {
    try {
        console.log('Reading schema.sql...');
        const schemaPath = path.join(__dirname, '../schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');

        // Split by semicolon but ignore ones inside quotes or comments if possible
        // For a simple college project schema, splitting by ; is usually fine
        const queries = schema
            .split(';')
            .map(q => q.trim())
            .filter(q => q.length > 0);

        console.log(`Connecting to ${process.env.DB_HOST}...`);

        for (let query of queries) {
            console.log(`Executing: ${query.substring(0, 50)}...`);
            await pool.query(query);
        }

        console.log('✅ Database initialized successfully on cloud!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error initializing database:', error);
        process.exit(1);
    }
}

initializeDatabase();
