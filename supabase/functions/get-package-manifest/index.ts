import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

// Canonical extensions for each package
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
    'skill_assess_manual_selection'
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
    'reasoning_mcq',
    'skill_assess'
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

    // Fetch authorized extensions from database table
    const { data: extensionsData, error: extError } = await supabaseClient
      .from('package_extensions')
      .select('extension_name')
      .eq('package_id', licenseData.packages.id)
      .eq('active', true)

    const dbExtensions: string[] = (!extError && extensionsData) ? extensionsData.map((e: any) => e.extension_name) : []
    const canonicalExtensions: string[] = PACKAGE_EXTENSIONS_MAP[packageCode] || []

    // Union: always include both DB configured and canonical package extensions
    const extensionsSet = new Set<string>([...dbExtensions, ...canonicalExtensions])
    const extensions = Array.from(extensionsSet)

    // Sync any missing canonical extensions back into the database
    for (const ext of canonicalExtensions) {
      if (!dbExtensions.includes(ext)) {
        try {
          await supabaseClient.from('package_extensions').insert({
            package_id: licenseData.packages.id,
            extension_name: ext,
            relative_path: `Application/Extensions/${ext}`,
            active: true
          })
        } catch (insertErr) {
          console.error(`Failed auto-syncing ${ext}:`, insertErr)
        }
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
