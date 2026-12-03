import nodemailer from 'nodemailer';

const PORTAL_URL = process.env.PORTAL_BASE_URL || 'https://opphantomsafe.vercel.app';
const GMAIL_USER = process.env.GMAIL_USER || 'brokenvidplay0@gmail.com';
const GMAIL_APP_PASSWORD = (process.env.GMAIL_APP_PASSWORD || 'twjh usbh hrcz rlkn').replace(/\s+/g, '');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: GMAIL_USER,
    pass: GMAIL_APP_PASSWORD,
  },
});

export default async function handler(req, res) {
  // Production CORS Hardening
  const allowedOrigins = [
    PORTAL_URL,
    'https://opphantomsafe.vercel.app',
    'http://localhost:5173',
    'http://localhost:3000'
  ];
  const origin = req.headers.origin;
  if (allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else if (!origin) {
    res.setHeader('Access-Control-Allow-Origin', '*');
  } else {
    // If request comes from another subdomain on vercel.app
    if (origin.endsWith('.vercel.app')) {
      res.setHeader('Access-Control-Allow-Origin', origin);
    }
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  // Hardened Security Headers on API responses
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Health check endpoint (information disclosure minimized)
  if (req.method === 'GET') {
    try {
      await transporter.verify();
      return res.status(200).json({ 
        status: 'online', 
        service: 'PhantomLead Vercel Serverless Email Engine',
        smtp_verified: true
      });
    } catch (verifyErr) {
      return res.status(500).json({
        status: 'error',
        smtp_verified: false
      });
    }
  }

  if (req.method === 'POST') {
    try {
      const { 
        toEmail, 
        toName, 
        invoiceNumber, 
        packageName, 
        packageCode,
        amount, 
        transactionRef, 
        pdfBase64, 
        manualBase64,
        toolGuideBase64,
        licenseKey,
        isWelcome,
        isExtension,
        extendedDays,
        newExpiry,
        isNewUserAlert,
        candidateEmail,
        candidateName,
        collegeName,
        department,
        academicYear,
        timestamp,
        // UTR Submission Alert to Admin
        isUtrSubmissionAlert,
        utrNumber,
        packageNameSubmitted,
        amountSubmitted,
        customerPhone,
        // License Revocation / Deletion Alert to Customer
        isRevocationNotice,
        isDeletionNotice,
        // Package Update Alert to Active Customers
        isPackageUpdateAlert,
        version,
        releaseNotes,
        downloadUrl,
        currency = 'INR' 
      } = req.body;

      // 1. Handle Admin Alert: Candidate Submitted Payment UTR Slip
      if (isUtrSubmissionAlert) {
        console.log(`[Admin Alert] Payment submitted: ${candidateEmail} - UTR: ${utrNumber}`);
        const utrHtml = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { margin: 0; padding: 0; background-color: #07090e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #e2e8f0; }
              .wrapper { max-width: 600px; margin: 30px auto; background-color: #0d111a; border: 1px solid #1a2333; border-radius: 8px; overflow: hidden; }
              .header-bar { height: 4px; background: #f59e0b; }
              .content { padding: 32px; }
              .brand { font-size: 22px; font-weight: 800; color: #f59e0b; letter-spacing: 1px; }
              .status-badge { display: inline-block; padding: 6px 14px; background: rgba(245, 158, 11, 0.1); border: 1px solid #f59e0b; border-radius: 4px; color: #f59e0b; font-size: 12px; font-weight: 700; margin: 16px 0; }
              .card { background: #131926; border: 1px solid #1e293b; border-radius: 6px; padding: 20px; }
              .row { display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 14px; }
              .label { color: #94a3b8; }
              .val { color: #ffffff; font-weight: 600; text-align: right; }
              .amber-val { color: #f59e0b; font-weight: 700; font-family: monospace; font-size: 15px; }
              .cyan-val { color: #00ffff; font-weight: 700; }
              .btn { display: inline-block; padding: 10px 20px; background: #f59e0b; color: #000; font-weight: bold; text-decoration: none; border-radius: 6px; font-size: 13px; margin-top: 15px; }
              .footer { padding: 18px 32px; background: #090c14; border-top: 1px solid #1a2333; font-size: 11px; color: #64748b; text-align: center; }
            </style>
          </head>
          <body>
            <div class="wrapper">
              <div class="header-bar"></div>
              <div class="content">
                <div class="brand">PHANTOMLEAD CLEARING DESK</div>
                <div class="status-badge">⚡ INCOMING PAYMENT SUBMISSION (PENDING REVIEW)</div>

                <p style="font-size: 15px; color: #cbd5e1; line-height: 1.6;">
                  A candidate has submitted their UPI payment reference slip and is awaiting admin approval:
                </p>

                <div class="card">
                  <div class="row">
                    <span class="label">Candidate Name:</span>
                    <span class="val">${candidateName || 'Verified Candidate'}</span>
                  </div>
                  <div class="row">
                    <span class="label">Email Address:</span>
                    <span class="val">${candidateEmail}</span>
                  </div>
                  ${customerPhone ? `
                  <div class="row">
                    <span class="label">Verified Mobile:</span>
                    <span class="val" style="color: #10b981;">+91 ${customerPhone}</span>
                  </div>
                  ` : ''}
                  ${department ? `
                  <div class="row">
                    <span class="label">Department:</span>
                    <span class="val">${department}</span>
                  </div>
                  ` : ''}
                  <div class="row">
                    <span class="label">Package Requested:</span>
                    <span class="cyan-val">${packageNameSubmitted || 'Security Suite'}</span>
                  </div>
                  <div class="row">
                    <span class="label">Amount Transferred:</span>
                    <span class="val" style="color: #10b981; font-weight: bold; font-size: 16px;">INR ${Number(amountSubmitted || 0).toLocaleString('en-IN')}</span>
                  </div>
                  <div style="height: 1px; background: #1e293b; margin: 12px 0;"></div>
                  <div class="row">
                    <span class="label" style="color: #f59e0b; font-weight: bold;">Submitted UTR / Ref:</span>
                    <span class="amber-val">${utrNumber}</span>
                  </div>
                </div>

                <div style="text-align: center;">
                  <a href="${PORTAL_URL}/admin/payments" class="btn">Open Admin Payments to Approve &rarr;</a>
                </div>
              </div>
              <div class="footer">
                PhantomLead Automated Merchant Clearing System
              </div>
            </div>
          </body>
          </html>
        `;

        await transporter.sendMail({
          from: `"PhantomLead Clearing" <${GMAIL_USER}>`,
          to: GMAIL_USER,
          subject: `[PAYMENT PENDING] INR ${amountSubmitted} - UTR: ${utrNumber} (${candidateName || candidateEmail})`,
          html: utrHtml,
        });

        return res.status(200).json({ success: true, message: 'Admin UTR alert dispatched' });
      }

      // 2. Handle Customer Alert: License Revocation
      if (isRevocationNotice) {
        console.log(`[Customer Alert] Sending revocation notice to: ${toEmail}`);
        const revokeHtml = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { margin: 0; padding: 0; background-color: #07090e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #e2e8f0; }
              .wrapper { max-width: 600px; margin: 30px auto; background-color: #0d111a; border: 1px solid #1a2333; border-radius: 8px; overflow: hidden; }
              .header-bar { height: 4px; background: #ff2a2b; }
              .content { padding: 32px; }
              .brand { font-size: 22px; font-weight: 800; color: #ff2a2b; letter-spacing: 1px; }
              .status-badge { display: inline-block; padding: 6px 14px; background: rgba(255, 42, 43, 0.1); border: 1px solid #ff2a2b; border-radius: 4px; color: #ff2a2b; font-size: 12px; font-weight: 700; margin: 16px 0; }
              .card { background: #131926; border: 1px solid #1e293b; border-radius: 6px; padding: 20px; }
              .row { display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 14px; }
              .label { color: #94a3b8; }
              .val { color: #ffffff; font-weight: 600; text-align: right; }
              .red-val { color: #ff2a2b; font-weight: 700; }
              .footer { padding: 18px 32px; background: #090c14; border-top: 1px solid #1a2333; font-size: 11px; color: #64748b; text-align: center; }
            </style>
          </head>
          <body>
            <div class="wrapper">
              <div class="header-bar"></div>
              <div class="content">
                <div class="brand">PHANTOMLEAD SECURITY SENTINEL</div>
                <div class="status-badge">🛑 LICENSE STATUS: REVOKED</div>

                <p style="font-size: 15px; color: #cbd5e1; line-height: 1.6;">
                  Hello <strong>${toName || 'Candidate'}</strong>,<br/>
                  This is an official administrative notice that your license clearance for <strong>${packageName || 'PhantomLead Workstation'}</strong> has been <strong>revoked</strong>.
                </p>

                <div class="card">
                  <div class="row">
                    <span class="label">Software Bundle:</span>
                    <span class="val">${packageName || 'Security Workstation'}</span>
                  </div>
                  <div class="row">
                    <span class="label">Hardware Node Lock:</span>
                    <span class="val" style="color: #00ffff;">Disengaged & Cleared</span>
                  </div>
                  <div class="row">
                    <span class="label">Clearance Status:</span>
                    <span class="red-val">TERMINATED / REVOKED</span>
                  </div>
                </div>

                <p style="font-size: 13px; color: #94a3b8; line-height: 1.5; margin-top: 16px;">
                  Your previous PC machine binding has been unlocked. If you believe this action was taken in error or if you wish to appeal or acquire a new pass, please contact our support desk:
                </p>
                <p style="font-size: 13px; color: #00ffff; font-family: monospace;">
                  Support: support@phantomlead.com
                </p>
                <div style="text-align: center; margin-top: 20px;">
                  <a href="${PORTAL_URL}/dashboard/packages" style="display: inline-block; padding: 10px 20px; background: #00ffff; color: #000; font-weight: bold; text-decoration: none; border-radius: 6px; font-size: 13px;">Open Student Portal &rarr;</a>
                </div>
              </div>
              <div class="footer">
                PhantomLead Security Platforms &bull; Central Identity Dispatch
              </div>
            </div>
          </body>
          </html>
        `;

        await transporter.sendMail({
          from: `"PhantomLead Security Platforms" <billing-automated@phantomlead.com>`,
          replyTo: `"PhantomLead Support Desk" <support@phantomlead.com>`,
          to: toEmail,
          subject: `[NOTICE] License Revocation Notice - PhantomLead Workstation`,
          html: revokeHtml,
        });

        return res.status(200).json({ success: true, message: 'Revocation notice delivered' });
      }

      // 3. Handle Customer Alert: License Deletion / Account Reset
      if (isDeletionNotice) {
        console.log(`[Customer Alert] Sending deletion reset notice to: ${toEmail}`);
        const deleteHtml = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { margin: 0; padding: 0; background-color: #07090e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #e2e8f0; }
              .wrapper { max-width: 600px; margin: 30px auto; background-color: #0d111a; border: 1px solid #1a2333; border-radius: 8px; overflow: hidden; }
              .header-bar { height: 4px; background: #64748b; }
              .content { padding: 32px; }
              .brand { font-size: 22px; font-weight: 800; color: #00ffff; letter-spacing: 1px; }
              .status-badge { display: inline-block; padding: 6px 14px; background: rgba(100, 116, 139, 0.15); border: 1px solid #64748b; border-radius: 4px; color: #cbd5e1; font-size: 12px; font-weight: 700; margin: 16px 0; }
              .card { background: #131926; border: 1px solid #1e293b; border-radius: 6px; padding: 20px; }
              .footer { padding: 18px 32px; background: #090c14; border-top: 1px solid #1a2333; font-size: 11px; color: #64748b; text-align: center; }
            </style>
          </head>
          <body>
            <div class="wrapper">
              <div class="header-bar"></div>
              <div class="content">
                <div class="brand">PHANTOMLEAD PLATFORMS</div>
                <div class="status-badge">ACCOUNT STATUS: RESET &bull; 100% FRESH</div>

                <p style="font-size: 15px; color: #cbd5e1; line-height: 1.6;">
                  Hello <strong>${toName || 'Candidate'}</strong>,<br/>
                  Your previous license profile and associated hardware bindings have been <strong>deleted and reset</strong> by the administrator.
                </p>

                <div class="card">
                  <p style="font-size: 13px; color: #94a3b8; line-height: 1.5; margin: 0;">
                    Your account has been restored to a clean, fresh state. You are now free to select a new software package or submit a fresh enrollment without previous hardware conflicts.
                  </p>
                </div>

                <p style="font-size: 13px; color: #94a3b8; line-height: 1.5; margin-top: 16px;">
                  To select a new package, log into your student workstation portal anytime:
                </p>
                <p style="text-align: center;">
                  <a href="${PORTAL_URL}/dashboard/packages" style="display: inline-block; padding: 10px 20px; background: #00ffff; color: #000; font-weight: bold; text-decoration: none; border-radius: 6px; font-size: 13px;">View Available Packages &rarr;</a>
                </p>
              </div>
              <div class="footer">
                PhantomLead Security Platforms &bull; support@phantomlead.com
              </div>
            </div>
          </body>
          </html>
        `;

        await transporter.sendMail({
          from: `"PhantomLead Security Platforms" <billing-automated@phantomlead.com>`,
          replyTo: `"PhantomLead Support Desk" <support@phantomlead.com>`,
          to: toEmail,
          subject: `[ACCOUNT UPDATE] Your License Profile Has Been Reset - PhantomLead`,
          html: deleteHtml,
        });

        return res.status(200).json({ success: true, message: 'Deletion notice delivered' });
      }

      // 4. Handle Customer Alert: Package Software Update Available
      if (isPackageUpdateAlert) {
        console.log(`[Customer Alert] Sending package update alert to: ${toEmail} for ${packageName} (v${version})`);
        
        const updateHtml = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { margin: 0; padding: 0; background-color: #07090e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #e2e8f0; }
              .wrapper { max-width: 600px; margin: 30px auto; background-color: #0d111a; border: 1px solid #1a2333; border-radius: 8px; overflow: hidden; }
              .header-bar { height: 4px; background: #00ffff; }
              .content { padding: 32px; }
              .brand { font-size: 22px; font-weight: 800; color: #00ffff; letter-spacing: 1px; }
              .status-badge { display: inline-block; padding: 6px 14px; background: rgba(0, 255, 255, 0.1); border: 1px solid #00ffff; border-radius: 4px; color: #00ffff; font-size: 12px; font-weight: 700; margin: 16px 0; }
              .card { background: #131926; border: 1px solid #1e293b; border-radius: 6px; padding: 20px; margin-bottom: 20px; }
              .row { display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 14px; }
              .label { color: #94a3b8; }
              .val { color: #ffffff; font-weight: 600; text-align: right; }
              .cyan-val { color: #00ffff; font-weight: 700; }
              .highlights-box { background: rgba(0, 255, 255, 0.05); border: 1px solid rgba(0, 255, 255, 0.2); border-radius: 6px; padding: 16px; margin: 20px 0; }
              .btn { display: inline-block; padding: 12px 24px; background: #00ffff; color: #000000; font-weight: 800; text-decoration: none; border-radius: 6px; font-size: 14px; letter-spacing: 0.5px; }
              .footer { padding: 18px 32px; background: #090c14; border-top: 1px solid #1a2333; font-size: 11px; color: #64748b; text-align: center; }
            </style>
          </head>
          <body>
            <div class="wrapper">
              <div class="header-bar"></div>
              <div class="content">
                <div class="brand">PHANTOMLEAD SYSTEM RELEASE SENTINEL</div>
                <div class="status-badge">🚀 SOFTWARE UPDATE RELEASED &bull; v${version || '2.0.0'}</div>

                <p style="font-size: 15px; color: #cbd5e1; line-height: 1.6;">
                  Hello <strong>${toName || 'Valued Candidate'}</strong>,<br/>
                  An official software update (<strong>v${version || '2.0.0'}</strong>) has been deployed for your active <strong>${packageName || 'PhantomLead Security Suite'}</strong> package.
                </p>

                <div class="card">
                  <div class="row">
                    <span class="label">Software Package:</span>
                    <span class="val">${packageName || 'Security Workstation'}</span>
                  </div>
                  <div class="row">
                    <span class="label">Release Version:</span>
                    <span class="cyan-val">v${version || '2.0.0'}</span>
                  </div>
                  <div class="row">
                    <span class="label">License Status:</span>
                    <span class="val" style="color: #10b981; font-weight: bold;">ACTIVE &bull; 100% ELIGIBLE FOR UPDATE</span>
                  </div>
                </div>

                <div class="highlights-box">
                  <div style="font-size: 13px; font-weight: bold; color: #00ffff; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px;">
                    ⚡ Release Briefing &amp; What's New:
                  </div>
                  <div style="font-size: 13px; color: #e2e8f0; line-height: 1.7; white-space: pre-wrap; font-family: inherit;">${releaseNotes || `• Enhanced zero-detection background whitelist signatures.\n• Low latency AI reasoning engine with enhanced accuracy.\n• Seamless in-place upgrade — keep your existing machine binding and license key.`}</div>
                </div>

                <div style="background: #131926; border: 1px solid #1e293b; border-radius: 6px; padding: 16px; margin-bottom: 24px;">
                  <div style="font-size: 12px; font-weight: bold; color: #f59e0b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">
                    🔧 Quick 60-Second Update Instructions:
                  </div>
                  <ol style="margin: 0; padding-left: 18px; font-size: 12px; color: #cbd5e1; line-height: 1.6;">
                    <li>Log into your <strong>PhantomLead Dashboard</strong> and open the <strong>Licenses</strong> tab.</li>
                    <li>Click <strong>Download Updated Installer</strong> (or run your edition-matched SecureInstaller.exe).</li>
                    <li>Paste your existing active license key and click Install. All updated extensions will be refreshed instantly!</li>
                  </ol>
                </div>

                <div style="text-align: center; margin: 28px 0 16px;">
                  <a href="${downloadUrl || `${PORTAL_URL}/dashboard/licenses`}" class="btn">
                    Access Dashboard &amp; Download Update &rarr;
                  </a>
                </div>
              </div>
              <div class="footer">
                &copy; ${new Date().getFullYear()} PhantomLead Security Platforms &bull; Central Release Sentinel<br/>
                Automated Release Notification &bull; support@phantomlead.com
              </div>
            </div>
          </body>
          </html>
        `;

        await transporter.sendMail({
          from: `"PhantomLead Release Sentinel" <billing-automated@phantomlead.com>`,
          replyTo: `"PhantomLead Support Desk" <support@phantomlead.com>`,
          to: toEmail,
          subject: `[UPDATE AVAILABLE] Version v${version} Released for ${packageName} - PhantomLead`,
          html: updateHtml,
        });

        return res.status(200).json({ success: true, message: `Package update alert delivered to ${toEmail}` });
      }

      // Handle Admin New User Enrollment Alert
      if (isNewUserAlert) {
        console.log(`[Admin Alert] New candidate enrolled: ${candidateEmail}`);
        const alertHtml = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { margin: 0; padding: 0; background-color: #07090e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #e2e8f0; }
              .wrapper { max-width: 600px; margin: 30px auto; background-color: #0d111a; border: 1px solid #1a2333; border-radius: 8px; overflow: hidden; }
              .header-bar { height: 4px; background: #00ffff; }
              .content { padding: 32px; }
              .brand { font-size: 22px; font-weight: 800; color: #00ffff; letter-spacing: 1px; }
              .status-badge { display: inline-block; padding: 6px 14px; background: rgba(0, 255, 255, 0.1); border: 1px solid #00ffff; border-radius: 4px; color: #00ffff; font-size: 12px; font-weight: 700; margin: 16px 0; }
              .card { background: #131926; border: 1px solid #1e293b; border-radius: 6px; padding: 20px; }
              .row { display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 14px; }
              .label { color: #94a3b8; }
              .val { color: #ffffff; font-weight: 600; text-align: right; }
              .cyan-val { color: #00ffff; font-weight: 700; }
              .footer { padding: 18px 32px; background: #090c14; border-top: 1px solid #1a2333; font-size: 11px; color: #64748b; text-align: center; }
            </style>
          </head>
          <body>
            <div class="wrapper">
              <div class="header-bar"></div>
              <div class="content">
                <div class="brand">PHANTOMLEAD SENTINEL</div>
                <div class="status-badge">● NEW CANDIDATE ENROLLMENT ALERT</div>

                <p style="font-size: 15px; color: #cbd5e1; line-height: 1.6;">
                  An incoming student has just completed their initial platform registration and verified their profile details:
                </p>

                <div class="card">
                  <div class="row">
                    <span class="label">Candidate Name:</span>
                    <span class="cyan-val">${candidateName || 'Not specified'}</span>
                  </div>
                  <div class="row">
                    <span class="label">Google / Auth Email:</span>
                    <span class="val">${candidateEmail}</span>
                  </div>
                  <div class="row">
                    <span class="label">College / Institute:</span>
                    <span class="val">${collegeName || 'Not specified'}</span>
                  </div>
                  ${department ? `
                  <div class="row">
                    <span class="label">Department:</span>
                    <span class="val">${department}</span>
                  </div>
                  ` : ''}
                  <div class="row">
                    <span class="label">Academic Year:</span>
                    <span class="val">${academicYear || 'Not specified'}</span>
                  </div>
                  <div class="row">
                    <span class="label">Enrolled At:</span>
                    <span class="val" style="color: #94a3b8; font-size: 12px;">${timestamp || new Date().toISOString()}</span>
                  </div>
                </div>

                <p style="font-size: 12px; color: #64748b; margin-top: 20px;">
                  This is a single-time automated briefing dispatched only upon first-time profile submission. No routine login alerts are sent.
                </p>
                <div style="text-align: center; margin-top: 20px;">
                  <a href="${PORTAL_URL}/admin/customers" style="display: inline-block; padding: 10px 20px; background: #00ffff; color: #000; font-weight: bold; text-decoration: none; border-radius: 6px; font-size: 13px;">View Student Directory &rarr;</a>
                </div>
              </div>
              <div class="footer">
                PhantomLead Security Telemetry &bull; Admin Incident Protocol
              </div>
            </div>
          </body>
          </html>
        `;

        await transporter.sendMail({
          from: `"PhantomLead Telemetry" <${GMAIL_USER}>`,
          to: GMAIL_USER,
          subject: `[ALERT] New Candidate Enrolled: ${candidateName} (${candidateEmail})`,
          html: alertHtml,
        });

        return res.status(200).json({ success: true, message: 'Admin alert dispatched' });
      }

      if (!toEmail) {
        return res.status(400).json({ error: 'toEmail is required in payload' });
      }

      console.log(`[Vercel Serverless Email] Sending transmission to ${toEmail} (isWelcome: ${Boolean(isWelcome)}, isExtension: ${Boolean(isExtension)})`);

      const attachments = [];

      if (pdfBase64) {
        attachments.push({
          filename: `${invoiceNumber || 'Official-Receipt'}.pdf`,
          content: pdfBase64.replace(/^data:application\/pdf;filename=.+;base64,/, '').replace(/^data:application\/pdf;base64,/, ''),
          encoding: 'base64',
        });
      }

      if (manualBase64) {
        attachments.push({
          filename: 'PhantomLead-Installation-Manual.pdf',
          content: manualBase64.replace(/^data:application\/pdf;filename=.+;base64,/, '').replace(/^data:application\/pdf;base64,/, ''),
          encoding: 'base64',
        });
      }

      if (toolGuideBase64) {
        attachments.push({
          filename: 'PhantomLead-Tool-Usage-Guide.pdf',
          content: toolGuideBase64.replace(/^data:application\/pdf;filename=.+;base64,/, '').replace(/^data:application\/pdf;base64,/, ''),
          encoding: 'base64',
        });
      }

      let emailSubject = `[INVOICE ${invoiceNumber}] Official Receipt & Setup Documents - PhantomLead`;
      let htmlContent = '';

      if (isExtension) {
        emailSubject = `[OFFICIAL NOTICE] License Extension Granted (+${extendedDays || 1} Days) - PhantomLead`;
        htmlContent = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { margin: 0; padding: 0; background-color: #07090e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #e2e8f0; }
              .wrapper { max-width: 600px; margin: 30px auto; background-color: #0d111a; border: 1px solid #1a2333; border-radius: 8px; overflow: hidden; }
              .header-bar { height: 4px; background: #00ffff; }
              .content { padding: 32px; }
              .brand { font-size: 24px; font-weight: 800; color: #00ffff; letter-spacing: 1px; margin-bottom: 4px; }
              .tagline { font-size: 11px; color: #64748b; letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 24px; }
              .status-badge { display: inline-block; padding: 6px 14px; background: rgba(0, 255, 255, 0.1); border: 1px solid #00ffff; border-radius: 4px; color: #00ffff; font-size: 12px; font-weight: 700; margin-bottom: 20px; }
              .card { background: #131926; border: 1px solid #1e293b; border-radius: 6px; padding: 20px; margin-bottom: 20px; }
              .row { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px; }
              .label { color: #94a3b8; }
              .val { color: #ffffff; font-weight: 600; text-align: right; }
              .cyan-val { color: #00ffff; font-weight: 700; }
              .divider { height: 1px; background: #1e293b; margin: 15px 0; }
              .footer { padding: 20px 32px; background: #090c14; border-top: 1px solid #1a2333; font-size: 12px; color: #64748b; text-align: center; }
            </style>
          </head>
          <body>
            <div class="wrapper">
              <div class="header-bar"></div>
              <div class="content">
                <div class="brand">PHANTOMLEAD</div>
                <div class="tagline">Official License Lifecycle Management</div>
                
                <div class="status-badge">TIME EXTENSION APPROVED &bull; ACTIVE</div>

                <p style="font-size: 15px; line-height: 1.6; color: #cbd5e1;">
                  Hello <strong>${toName || 'Candidate'}</strong>,<br/>
                  Your administrator has granted an official validity time extension for your <strong>PhantomLead Workstation</strong> license.
                </p>

                <div class="card">
                  <div class="row">
                    <span class="label">Extension Granted:</span>
                    <span class="cyan-val">+${extendedDays || 1} Day(s) Extra Access</span>
                  </div>
                  <div class="row">
                    <span class="label">New Expiration Window:</span>
                    <span class="val">${newExpiry || 'Updated in Portal'}</span>
                  </div>
                  <div class="divider"></div>
                  <div class="row">
                    <span class="label">Software Status:</span>
                    <span class="val" style="color: #10b981; font-weight: bold;">ACTIVE &bull; CONTINUOUS CLEARANCE</span>
                  </div>
                </div>

                <p style="font-size: 13px; color: #94a3b8; line-height: 1.5;">
                  You do not need to generate a new key or re-install the software. Your existing machine binding and license key will remain authorized through this new expiration timestamp.
                </p>
                <div style="text-align: center; margin-top: 20px;">
                  <a href="${PORTAL_URL}/dashboard/licenses" style="display: inline-block; padding: 10px 20px; background: #00ffff; color: #000; font-weight: bold; text-decoration: none; border-radius: 6px; font-size: 13px;">View Active Licenses &rarr;</a>
                </div>
              </div>
              <div class="footer">
                &copy; ${new Date().getFullYear()} PhantomLead Security Platforms. support@phantomlead.com
              </div>
            </div>
          </body>
          </html>
        `;
      } else if (isWelcome) {
        emailSubject = `Welcome to PhantomLead - Account Initialized & Protocol Guidelines`;
        htmlContent = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { margin: 0; padding: 0; background-color: #07090e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #e2e8f0; }
              .wrapper { max-width: 600px; margin: 30px auto; background-color: #0d111a; border: 1px solid #1a2333; border-radius: 8px; overflow: hidden; }
              .header-bar { height: 4px; background: #00ffff; }
              .content { padding: 32px; }
              .brand { font-size: 24px; font-weight: 800; color: #00ffff; letter-spacing: 1px; margin-bottom: 4px; }
              .tagline { font-size: 11px; color: #64748b; letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 24px; }
              .status-badge { display: inline-block; padding: 6px 14px; background: rgba(0, 255, 255, 0.1); border: 1px solid #00ffff; border-radius: 4px; color: #00ffff; font-size: 12px; font-weight: 700; margin-bottom: 20px; }
              .footer { padding: 20px 32px; background: #090c14; border-top: 1px solid #1a2333; font-size: 12px; color: #64748b; text-align: center; }
            </style>
          </head>
          <body>
            <div class="wrapper">
              <div class="header-bar"></div>
              <div class="content">
                <div class="brand">PHANTOMLEAD</div>
                <div class="tagline">Official Access &amp; Session Initialized</div>
                
                <div class="status-badge">ACCOUNT ONLINE &bull; READY</div>

                <p style="font-size: 15px; line-height: 1.6; color: #cbd5e1;">
                  Hello <strong>${toName || 'Candidate'}</strong>,<br/>
                  Welcome to the <strong>PhantomLead Examination Workstation</strong> platform. Your account session has been initialized.
                </p>

                <p style="font-size: 14px; color: #94a3b8; line-height: 1.6;">
                  From your student portal, you can select customized package bundles for automated LMS multiple-choice questions, reasoning &amp; skill assessments, oral viva explainer paragraph generators, and coding assistants (Java, Python 3, C, DBMS/SQL).
                </p>

                <p style="font-size: 13px; color: #64748b;">
                  If you have already submitted proof of payment, your license key and installation manual PDF will be emailed to you immediately upon Admin verification.
                </p>
                <div style="text-align: center; margin-top: 22px;">
                  <a href="${PORTAL_URL}/dashboard/packages" style="display: inline-block; padding: 11px 22px; background: #00ffff; color: #000; font-weight: bold; text-decoration: none; border-radius: 6px; font-size: 13px;">Open Student Dashboard &rarr;</a>
                </div>
              </div>
              <div class="footer">
                &copy; ${new Date().getFullYear()} PhantomLead Security Platforms. support@phantomlead.com
              </div>
            </div>
          </body>
          </html>
        `;
      } else {
        htmlContent = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { margin: 0; padding: 0; background-color: #07090e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #e2e8f0; }
              .wrapper { max-width: 600px; margin: 30px auto; background-color: #0d111a; border: 1px solid #1a2333; border-radius: 8px; overflow: hidden; }
              .header-bar { height: 4px; background: #00ffff; }
              .content { padding: 32px; }
              .brand { font-size: 24px; font-weight: 800; color: #00ffff; letter-spacing: 1px; margin-bottom: 4px; }
              .tagline { font-size: 11px; color: #64748b; letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 24px; }
              .status-badge { display: inline-block; padding: 6px 14px; background: rgba(0, 255, 255, 0.1); border: 1px solid #00ffff; border-radius: 4px; color: #00ffff; font-size: 12px; font-weight: 700; margin-bottom: 20px; }
              .card { background: #131926; border: 1px solid #1e293b; border-radius: 6px; padding: 20px; margin-bottom: 20px; }
              .row { display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px; }
              .label { color: #94a3b8; }
              .val { color: #ffffff; font-weight: 600; text-align: right; }
              .cyan-val { color: #00ffff; font-weight: 700; }
              .divider { height: 1px; background: #1e293b; margin: 15px 0; }
              .key-box { background: #080d16; border: 1px solid #00ffff; border-radius: 6px; padding: 14px; margin-top: 15px; font-family: monospace; font-size: 14px; color: #00ffff; text-align: center; word-break: break-all; }
              .footer { padding: 20px 32px; background: #090c14; border-top: 1px solid #1a2333; font-size: 12px; color: #64748b; text-align: center; }
            </style>
          </head>
          <body>
            <div class="wrapper">
              <div class="header-bar"></div>
              <div class="content">
                <div class="brand">PHANTOMLEAD</div>
                <div class="tagline">Official Billing &amp; Entitlement Notification</div>
                
                <div class="status-badge">PAYMENT APPROVED &bull; LICENSE ISSUED</div>

                <p style="font-size: 15px; line-height: 1.6; color: #cbd5e1;">
                  Hello <strong>${toName || 'Valued Client'}</strong>,<br/>
                  Your payment for <strong>${packageName}</strong> has been <strong>approved</strong>. Your cryptographic license key and complete installation guide have been generated.
                </p>

                <div class="card">
                  <div class="row">
                    <span class="label">Invoice No:</span>
                    <span class="val">${invoiceNumber}</span>
                  </div>
                  <div class="row">
                    <span class="label">Transaction Ref / UTR:</span>
                    <span class="val">${transactionRef || 'VERIFIED'}</span>
                  </div>
                  <div class="row">
                    <span class="label">Security Package:</span>
                    <span class="val">${packageName}</span>
                  </div>
                  <div class="divider"></div>
                  <div class="row" style="font-size: 16px;">
                    <span class="label" style="color: #ffffff; font-weight: bold;">Amount Paid:</span>
                    <span class="cyan-val">${currency} ${Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>

                  ${licenseKey ? `
                    <div style="font-size: 11px; color: #94a3b8; margin-top: 14px; text-transform: uppercase; font-weight: bold;">Cryptographic License Key (Copy into Installer):</div>
                    <div class="key-box">${licenseKey}</div>
                  ` : ''}
                </div>

                <!-- CRITICAL SECURITY PROTOCOLS & ANTI-TAMPER POLICY -->
                <div style="background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.4); border-radius: 6px; padding: 16px; margin: 20px 0;">
                  <div style="color: #ff4d4d; font-weight: 800; font-size: 12px; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 8px;">
                    ⚠️ MANDATORY SECURITY RULES &amp; SYSTEM INTEGRITY POLICY
                  </div>
                  <ol style="margin: 0; padding-left: 18px; font-size: 12px; color: #fca5a5; line-height: 1.6;">
                    <li style="margin-bottom: 6px;">
                      <strong>Zero-Sharing &amp; 1-PC Lock:</strong> This license key is cryptographically bounded to your specific machine hardware upon first activation. Sharing, re-distributing, or running this key on multiple computers is strictly prohibited.
                    </li>
                    <li style="margin-bottom: 6px;">
                      <strong>Background Integrity Analysis:</strong> The Sentinel runtime conducts active integrity telemetry during examination sessions. Any attempt to modify, reverse-engineer, decompile, or violate the official installation setup guide will trigger an automated alert.
                    </li>
                    <li>
                      <strong>Immediate Revocation &amp; No Refund Policy:</strong> Any unauthorized hardware mismatch or policy violation results in <em>immediate, irreversible license revocation</em> with automatic remote host sanitization. In such events, <strong>no refunds or reinstatement will be granted</strong> under any circumstances.
                    </li>
                  </ol>
                </div>

                <div style="background: #131926; border: 1px solid #1e293b; border-radius: 6px; padding: 16px; margin-top: 20px;">
                  <div style="font-size: 12px; font-weight: bold; color: #00ffff; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">
                    📎 Official Secure Documents Attached (PDF):
                  </div>
                  <p style="font-size: 13px; color: #cbd5e1; line-height: 1.6; margin: 0;">
                    1. 📄 <strong>${invoiceNumber || 'Official-Receipt'}.pdf</strong> &mdash; Official Tax Invoice &amp; Entitlement Receipt<br/>
                    2. 📘 <strong>PhantomLead-Installation-Manual.pdf</strong> &mdash; Step-by-step SEB Setup &amp; HWID Registration<br/>
                    3. ⚡ <strong>PhantomLead-Tool-Usage-Guide.pdf</strong> &mdash; Complete Shortcut Keys &amp; Operation Protocols for <strong>${packageName}</strong>
                  </p>
                </div>
                <div style="text-align: center; margin-top: 24px;">
                  <a href="${PORTAL_URL}/dashboard/licenses" style="display: inline-block; padding: 12px 24px; background: #00ffff; color: #000; font-weight: 800; text-decoration: none; border-radius: 6px; font-size: 13px;">Open Licenses &amp; Download Installer &rarr;</a>
                </div>
              </div>
              <div class="footer">
                &copy; ${new Date().getFullYear()} PhantomLead Security Platforms. All rights reserved.<br/>
                Direct Dispatch &bull; support@phantomlead.com
              </div>
            </div>
          </body>
          </html>
        `;
      }

      const mailOptions = {
        from: `"PhantomLead Security Platforms" <billing-automated@phantomlead.com>`,
        replyTo: `"PhantomLead Support Desk" <support@phantomlead.com>`,
        to: toEmail,
        subject: emailSubject,
        html: htmlContent,
        attachments
      };

      const info = await transporter.sendMail(mailOptions);
      console.log(`[Vercel Serverless Email SUCCESS] MessageId: ${info.messageId}`);

      return res.status(200).json({
        success: true,
        messageId: info.messageId,
        invoiceNumber,
        toEmail
      });

    } catch (err) {
      console.error('[Vercel Serverless Email ERROR]:', err);
      return res.status(500).json({
        success: false,
        error: err.message
      });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
