import { createClient } from "@supabase/supabase-js";

// Filled in by vite.config.ts from VITE_SUPABASE_URL / SUPABASE_URL (and the matching public key).
declare const __SUPABASE_URL__: string;
declare const __SUPABASE_ANON_KEY__: string;

const url = __SUPABASE_URL__;
const key = __SUPABASE_ANON_KEY__;

/** null while the environment variables are missing: /admin then explains how to configure them. */
export const supabase = url && key ? createClient(url, key) : null;
