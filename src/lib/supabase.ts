import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** null while the environment variables are missing: the site then shows its built-in content. */
export const supabase = url && key ? createClient(url, key) : null;
