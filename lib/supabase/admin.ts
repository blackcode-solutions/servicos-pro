import "server-only"; // erro em build-time se algo tentar importar isso num componente client
import { createBrowserClient } from '@supabase/ssr'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // SEM prefixo NEXT_PUBLIC_

// Este client ignora RLS (bypass total). Só pode ser usado em:
// - Server Components (suas páginas app/**/page.tsx, sem "use client")
// - Route Handlers (app/api/**/route.ts)
// - Server Actions
// NUNCA em um arquivo/componente marcado "use client".
export const supabase = url && serviceKey ? createBrowserClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
}) : null;

export const isSupabaseConfigured = Boolean(supabase);

export function checkSupabaseAdminConfig() {
  console.log("🔍 Config do client admin (service role):");
  console.log("- URL configurada:", url ? "S" : "N");
  console.log("- SERVICE_ROLE_KEY configurada:", serviceKey ? "S" : "N");
  console.log("- Cliente criado:", supabase ? "S" : "N");
}
