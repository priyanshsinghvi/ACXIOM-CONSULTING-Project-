/**
 * Password Migration Script
 * 
 * This script migrates all plain-text passwords in the database to bcrypt hashed passwords
 * 
 * Usage: npm run migrate-passwords
 */

import * as bcrypt from 'bcryptjs';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync } from 'fs';

// Get directory name in ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env file from project root
const envPath = join(__dirname, '..', '.env');
const envContent = readFileSync(envPath, 'utf-8');
const envVars: Record<string, string> = {};

envContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...valueParts] = trimmed.split('=');
        if (key) {
            envVars[key.trim()] = valueParts.join('=').trim();
        }
    }
});

const SUPABASE_URL = envVars.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = envVars.VITE_SUPABASE_ANON_KEY || '';
const SALT_ROUNDS = 10;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.error('❌ Error: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set in .env file');
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

interface User {
    id: string;
    user_id: string;
    password: string;
    name: string;
}

const isPasswordHashed = (password: string): boolean => {
    return password.startsWith('$2a$') || password.startsWith('$2b$');
};

const migratePasswords = async () => {
    console.log('🔄 Starting password migration...\n');

    // Fetch all users
    const { data: users, error } = await supabase
        .from('users')
        .select('id, user_id, password, name');

    if (error) {
        console.error('❌ Error fetching users:', error.message);
        return;
    }

    if (!users || users.length === 0) {
        console.log('ℹ️  No users found in database');
        return;
    }

    console.log(`📊 Found ${users.length} users\n`);

    let migrated = 0;
    let skipped = 0;
    let failed = 0;

    for (const user of users as User[]) {
        // Skip if already hashed
        if (isPasswordHashed(user.password)) {
            console.log(`⏭️  Skipped ${user.user_id} (${user.name}) - already hashed`);
            skipped++;
            continue;
        }

        try {
            // Hash the plain text password
            const hashedPassword = await bcrypt.hash(user.password, SALT_ROUNDS);

            // Update in database
            const { error: updateError } = await supabase
                .from('users')
                .update({ password: hashedPassword })
                .eq('id', user.id);

            if (updateError) {
                console.error(`❌ Failed to update ${user.user_id}:`, updateError.message);
                failed++;
            } else {
                console.log(`✅ Migrated ${user.user_id} (${user.name})`);
                migrated++;
            }
        } catch (err) {
            console.error(`❌ Error migrating ${user.user_id}:`, err);
            failed++;
        }
    }

    console.log('\n' + '='.repeat(50));
    console.log('📊 Migration Summary:');
    console.log('='.repeat(50));
    console.log(`✅ Migrated: ${migrated}`);
    console.log(`⏭️  Skipped (already hashed): ${skipped}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`📈 Total: ${users.length}`);
    console.log('='.repeat(50) + '\n');

    if (failed > 0) {
        console.log('⚠️  Some passwords failed to migrate. Please check errors above.');
        process.exit(1);
    } else if (migrated > 0) {
        console.log('🎉 All plain-text passwords have been successfully migrated!');
    } else {
        console.log('ℹ️  All passwords were already hashed. No migration needed.');
    }
};

migratePasswords();
