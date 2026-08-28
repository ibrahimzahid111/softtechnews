import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Only enable Supabase when valid credentials are present.
// The anon key must be a JWT (starts with "eyJ") from Settings → API in Supabase.
export const isSupabaseEnabled =
  !!supabaseUrl &&
  !!supabaseAnonKey &&
  supabaseAnonKey.startsWith('eyJ') &&
  supabaseUrl.includes('.supabase.co')

const clientUrl = supabaseUrl || 'https://placeholder.supabase.co'
const clientAnonKey = supabaseAnonKey || 'supabase-disabled'

const DATABASE_TIMEOUT_MS = 500

export const supabase = createClient(clientUrl, clientAnonKey, {
  global: {
    fetch: (input, init) =>
      fetch(input, {
        ...init,
        signal: AbortSignal.timeout(DATABASE_TIMEOUT_MS),
      }),
  },
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
})
