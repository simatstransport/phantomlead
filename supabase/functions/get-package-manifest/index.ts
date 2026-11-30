import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

// Default hardcoded mappings for fallback safety
const PACKAGE_EXTENSIONS_MAP: Record<string, string[]> = {
  'FULL_ACCESS': [
    'lms_mcq',
    'reasoning_mcq',
    'viva_paragraph',
    'java_coding',
    'python_coding',
    'c_coding',
    'dbms_coding',
    'skill_assess'
  ],
  'FULL_ACCESS_MANUAL': [
    'lms_mcq_manual_selection',
    'viva_paragraph',
    'java_coding',
    'python_coding',
    'c_coding',
    'dbms_coding',
    'skill_assess'
  ],
  'PYTHON_C': [
    'python_coding',
    'c_coding'
  ],
  'JAVA_VIVA': [
    'java_coding',
    'viva_paragraph'
  ],
  'JAVA_QA': [
    'java_coding',
    'viva_paragraph',
    'lms_mcq',
    'skill_assess'
  ],
  'QA_PLACEMENT': [
    'lms_mcq',
    'reasoning_mcq'
  ]
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' } })
  }

  try {
    const { license_key } = await req.json()

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Hash license key
    const encoder = new TextEncoder()
    const data = encoder.encode(license_key)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const license_key_hash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')

    // Get license and package details
    const { data: licenseData, error: licenseError } = await supabaseClient
      .from('licenses')
      .select(`
        *,
        packages (
          id, package_code, version, sha256
        )
      `)
      .eq('license_key_hash', license_key_hash)
      .eq('status', 'ACTIVE')
      .single()

    if (licenseError || !licenseData) {
      return new Response(JSON.stringify({ error: 'Unauthorized or invalid license' }), { headers: { 'Content-Type': 'application/json' }, status: 403 })
    }

    const packageCode = licenseData.packages.package_code;

    // First attempt: fetch authorized extensions from database
    const { data: extensionsData, error: extError } = await supabaseClient
      .from('package_extensions')
      .select('extension_name')
      .eq('package_id', licenseData.packages.id)
      .eq('active', true)

    let extensions: string[] = []
    if (!extError && extensionsData && extensionsData.length > 0) {
      extensions = extensionsData.map((e: any) => e.extension_name)
    } else {
      // Fallback to static mapping if database table row is missing or empty
      extensions = PACKAGE_EXTENSIONS_MAP[packageCode] || []
    }

    // Double-check: ensure extensions is populated if mapped
    if (extensions.length === 0 && PACKAGE_EXTENSIONS_MAP[packageCode]) {
      extensions = PACKAGE_EXTENSIONS_MAP[packageCode]
    }

    // Auto-sync back to package_extensions table if missing in DB
    if ((!extensionsData || extensionsData.length === 0) && extensions.length > 0) {
      try {
        const rowsToInsert = extensions.map((ext: string) => ({
          package_id: licenseData.packages.id,
          extension_name: ext,
          relative_path: `Application/Extensions/${ext}`,
          active: true
        }))
        await supabaseClient.from('package_extensions').insert(rowsToInsert)
      } catch (insertErr) {
        console.error('Failed auto-syncing package_extensions:', insertErr)
      }
    }

    return new Response(
      JSON.stringify({ 
        package_code: packageCode,
        version: licenseData.packages.version,
        sha256: licenseData.packages.sha256,
        extensions: extensions
      }),
      { headers: { 'Content-Type': 'application/json' }, status: 200 }
    )
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { headers: { 'Content-Type': 'application/json' }, status: 500 })
  }
})
