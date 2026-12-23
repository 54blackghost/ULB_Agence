import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  // Reads .env files and the build's environment (Vercel) without any prefix filter.
  const env = loadEnv(mode, process.cwd(), "");
  const first = (...names: string[]) => names.map((n) => env[n]).find(Boolean) ?? "";

  return {
    plugins: [react(), tailwindcss()],
    // Accept the names Supabase and Vercel's Supabase integration use too.
    // Only the public URL and the public (anon / publishable) key are exposed: never a service_role key.
    define: {
      __SUPABASE_URL__: JSON.stringify(
        first("VITE_SUPABASE_URL", "SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL"),
      ),
      __SUPABASE_ANON_KEY__: JSON.stringify(
        first(
          "VITE_SUPABASE_ANON_KEY",
          "SUPABASE_ANON_KEY",
          "NEXT_PUBLIC_SUPABASE_ANON_KEY",
          "SUPABASE_PUBLISHABLE_KEY",
          "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
        ),
      ),
    },
  };
});
