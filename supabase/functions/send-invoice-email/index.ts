import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const PORTAL_BASE_URL = Deno.env.get('PORTAL_BASE_URL') || 'https://opphantomsafe.vercel.app'

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) throw new Error('Missing authorization header')

    const body = await req.json()
    const {
      to_email,
      to_name,
      invoice_number,
      package_name,
      amount,
      currency = 'INR',
      transaction_ref,
      pdf_base64
    } = body

    if (!to_email) throw new Error('Target email address is required')

    // Forward to the canonical Vercel Nodemailer Serverless API
    const relayRes = await fetch(`${PORTAL_BASE_URL}/api/send-invoice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        toEmail: to_email,
        toName: to_name,
        invoiceNumber: invoice_number,
        packageName: package_name,
        amount,
        currency,
        transactionRef: transaction_ref,
        pdfBase64: pdf_base64
      })
    })

    const relayData = await relayRes.json().catch(() => ({}))
    if (!relayRes.ok || relayData.success === false) {
      throw new Error(relayData.error || `Mail relay failed with status ${relayRes.status}`)
    }

    return new Response(JSON.stringify({
      success: true,
      message: `Invoice email successfully dispatched to ${to_email}`,
      invoice_number,
      messageId: relayData.messageId
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200
    })
  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      error: error instanceof Error ? error.message : 'Unexpected mail relay error'
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500
    })
  }
})
