import "server-only"; // erro em build-time se algo tentar importar isso num componente client
import { createBrowserClient } from '@supabase/ssr'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // SEM prefixo NEXT_PUBLIC_

// Este client ignora RLS (bypass total). Só pode ser usado em:
// - Server Components (suas páginas app/**/page.tsx, sem "use client")
// - Route Handlers (app/api/**/route.ts)
// - Server Actions
// NUNCA em um arquivo/componente marcado "use client".
//
// ⚠️ IMPORTANTE: o supabase-js usa `fetch` por baixo dos panos. Dentro de
// Server Components do Next.js (App Router), QUALQUER `fetch` — inclusive os
// disparados por bibliotecas como o supabase-js — é interceptado pelo cache
// de dados do Next e, por padrão, tratado como `force-cache`. Em produção
// (build otimizado) esse cache é muito mais agressivo que em `next dev`,
// por isso a listagem funcionava no localhost e ficava desatualizada em
// produção. Passamos um `fetch` customizado com `cache: 'no-store'` pra
// esse client NUNCA usar o cache de dados do Next — sempre busca fresco.
export const supabase = url && serviceKey ? createBrowserClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
  global: {
    fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
  },
}) : null;

export const isSupabaseConfigured = Boolean(supabase);

export function checkSupabaseAdminConfig() {
  console.log("🔍 Config do client admin (service role):");
  console.log("- URL configurada:", url ? "S" : "N");
  console.log("- SERVICE_ROLE_KEY configurada:", serviceKey ? "S" : "N");
  console.log("- Cliente criado:", supabase ? "S" : "N");
}
