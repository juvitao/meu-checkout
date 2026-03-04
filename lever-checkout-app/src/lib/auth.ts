/* ─── Lever Checkout — Auth Helpers ─── */

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Browser-side Supabase client with auth session
function getAuthClient() {
    return createClient(url, anonKey, {
        auth: { persistSession: true },
    });
}

export async function signIn(email: string, password: string) {
    const supabase = getAuthClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    return data;
}

export async function signUp(email: string, password: string) {
    const supabase = getAuthClient();
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw new Error(error.message);
    return data;
}

export async function signOut() {
    const supabase = getAuthClient();
    await supabase.auth.signOut();
}

export async function getSession() {
    const supabase = getAuthClient();
    const { data } = await supabase.auth.getSession();
    return data.session;
}

export async function getUser() {
    const supabase = getAuthClient();
    const { data } = await supabase.auth.getUser();
    return data.user;
}

export { getAuthClient };
