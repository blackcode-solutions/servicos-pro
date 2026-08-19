// lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createBrowserClient(url, anonKey)
export const isSupabaseConfigured = Boolean(url && anonKey)

// Função para verificar a configuração (debug)
export function checkSupabaseConfig() {
  console.log('🔍 Verificando configuração do Supabase:')
  console.log('- URL configurada:', url ? 'S' : 'N')
  console.log('- ANON_KEY configurada:', anonKey ? 'S' : 'N')
  console.log('- Cliente criado:', supabase ? 'S' : 'N')
  console.log('- URL:', url)
  return { url, anonKey, supabase }
}