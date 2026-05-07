import { createClient } from '@supabase/supabase-js';

// Using public anon key for signup. Note that email confirmations might need to be disabled
// in the Supabase Dashboard -> Auth -> Providers -> Email -> Confirm email.
const SUPABASE_URL = 'https://wqsubfzpmpuwdghebceg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_6jQOg6sumKqc9RR0V5pV1Q_6bj1kIBe';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const usersToSeed = [
    { email: 'superadmin@ossoolli.com', password: 'password', role: 'super_admin' },
    { email: 'admin@ossoolli.com', password: 'password', role: 'admin' },
    { email: 'owner@ossoolli.com', password: 'password', role: 'owner' },
    { email: 'tenant@ossoolli.com', password: 'password', role: 'tenant' }
];

async function seed() {
    console.log('🔄 Seeding starting...');
    for (const u of usersToSeed) {
        const { data, error } = await supabase.auth.signUp({
            email: u.email,
            password: u.password,
            options: {
                data: {
                    role: u.role
                }
            }
        });

        if (error) {
            console.error(`❌ Failed to register ${u.email}:`, error.message);
        } else {
            console.log(`✅ Successfully registered ${u.email} with role: ${u.role}`);
        }
    }
    console.log('🎉 Seeding complete. Remember to disable Email Confirmations in Supabase Dashboard if the users do not show up as verified.');
}

seed();
