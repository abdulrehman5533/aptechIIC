import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseKey)

export const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS || 'admin@aptech.com').split(',').map(e => e.trim())

// Site URL for email redirects (falls back to current origin)
export const SITE_URL = import.meta.env.VITE_SITE_URL || window.location.origin

// Keep backward compatibility
export const ADMIN_EMAIL = ADMIN_EMAILS[0]
