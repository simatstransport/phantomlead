import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
}

const BLOCKED_DUMMY_PHONES = new Set([
  '9876543210',
  '9123456789',
  '8901234567',
  '7890123456',
  '6789012345',
  '9876501234',
  '9876598765',
  '9123491234',
  '9988776655',
  '8877665544',
  '7766554433',
  '6655443322',
  '9900990099',
  '9000012345'
])

function cleanPhone(raw: string): string {
  let digits = (raw || '').replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
  return digits
}

function validatePhone(raw: string): { isValid: boolean; clean: string; error?: string } {
  const clean = cleanPhone(raw)
  if (!clean) return { isValid: false, clean, error: 'Phone number is required.' }
  if (clean.length !== 10) return { isValid: false, clean, error: 'Must be exactly 10 digits.' }
  if (!['6', '7', '8', '9'].includes(clean[0])) {
    return { isValid: false, clean, error: 'Must begin with 6, 7, 8, or 9 for Indian mobile numbers.' }
  }
  if (/^(\d)\1{9}$/.test(clean) || BLOCKED_DUMMY_PHONES.has(clean)) {
    return { isValid: false, clean, error: 'Dummy or test phone numbers are not allowed. Enter your real active number.' }
  }
  const counts: Record<string, number> = {}
  for (const ch of clean) counts[ch] = (counts[ch] || 0) + 1
  if (Object.keys(counts).length < 3 || Math.max(...Object.values(counts)) >= 7) {
    return { isValid: false, clean, error: 'Phone number appears invalid (too many repeated digits).' }
  }
  // Check 8+ consecutive ascending or descending digits
  let asc = 1, desc = 1
  for (let i = 1; i < clean.length; i++) {
    const prev = Number(clean[i - 1])
    const curr = Number(clean[i])
    asc = curr === (prev + 1) % 10 ? asc + 1 : 1
    desc = prev === (curr + 1) % 10 ? desc + 1 : 1
    if (asc >= 8 || desc >= 8) {
      return { isValid: false, clean, error: 'Sequential dummy phone numbers are not allowed.' }
    }
  }
  return { isValid: true, clean }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: corsHeaders })

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ valid: false, error: 'Missing authorization header' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 401
      })
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false }
    })
    const jwt = authHeader.replace('Bearer ', '')
    const { data: userData, error: authError } = await authClient.auth.getUser(jwt)
    if (authError || !userData.user) {
      return new Response(JSON.stringify({ valid: false, error: 'Unauthorized session' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 401
      })
    }

    const { phone } = await req.json()
    const check = validatePhone(String(phone || ''))
    if (!check.isValid) {
      return new Response(JSON.stringify({ valid: false, error: check.error }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400
      })
    }

    const serviceClient = createClient(supabaseUrl, serviceRoleKey)

    // Verify this 10-digit number is not already claimed by a different account
    const { data: duplicateRows, error: dupErr } = await serviceClient
      .from('customers')
      .select('id, user_id')
      .eq('phone', check.clean)
      .neq('user_id', userData.user.id)
      .limit(1)

    if (dupErr) throw dupErr

    if (duplicateRows && duplicateRows.length > 0) {
      return new Response(JSON.stringify({
        valid: false,
        error: 'This mobile number is already registered to another student account. Please enter your own personal 10-digit number.'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 409
      })
    }

    const nowIso = new Date().toISOString()

    // Update customer's phone + verification timestamp if record exists
    await serviceClient
      .from('customers')
      .update({
        phone: check.clean,
        phone_verified: true,
        phone_verified_at: nowIso,
        updated_at: nowIso
      })
      .eq('user_id', userData.user.id)

    return new Response(JSON.stringify({
      valid: true,
      phone: check.clean,
      verified_at: nowIso
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200
    })
  } catch (error) {
    return new Response(JSON.stringify({
      valid: false,
      error: error instanceof Error ? error.message : 'Unexpected server error'
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500
    })
  }
})
