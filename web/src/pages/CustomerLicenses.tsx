import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Download, Copy, Check, Clock, Calendar, ShieldCheck, Laptop, 
  AlertTriangle, Sparkles, Cpu, RefreshCw, HardDrive, 
  CheckCircle2, ArrowRight, Key, Loader2, FileText, X
} from 'lucide-react';
import { supabase } from '../services/supabase';
import { HowItWorksCard } from '../components/HowItWorksCard';
import { FeedbackModal } from '../components/FeedbackModal';
import { FeedbackSummaryCard } from '../components/FeedbackSummaryCard';
import { PackageToolsUsageCard } from '../components/PackageToolsUsageCard';
import { downloadInstaller } from '../utils/download';
import { generatePhantomInvoicePDF } from '../services/invoiceGenerator';

type CustomerLicense = {
  id: string;
  status: string;
  payment_type: string;
  duration_months?: number | null;
  issued_at: string;
  expires_at: string | null;
  device_id?: string | null;
  license_key: string | null;
  payment_id?: string | null;
  payments?: {
    id: string;
    amount: number;
    upi_transaction_id: string;
    submitted_at?: string;
  } | null;
  packages: { package_name: string; package_code: string; price?: number; version?: string; updated_at?: string };
  customers: { full_name: string; email?: string };
  devices?: { registered_at: string; hostname?: string | null } | { registered_at: string; hostname?: string | null }[] | null;
};

// Formats an ISO date into full readable date and time: e.g. "19 Oct 2026, 01:15:20 PM"
const formatFullDateTime = (dateStr: string | null | undefined): string | null => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
};

// Safely extracts device info from PostgREST relationship
const getDeviceData = (license: CustomerLicense): { registered_at: string; hostname?: string | null } | null => {
  if (!license.devices) return null;
  if (Array.isArray(license.devices)) {
    return license.devices[0] || null;
  }
  return license.devices;
};

// Calculates live ticking countdown with minus sign and natural language subtext
const getTimeRemaining = (expiresAt: string | null | undefined, now: number) => {
  if (!expiresAt) {
    return {
      countdownStr: '♾️ Lifetime',
      moreToExpireText: 'Permanent access (Never expires)',
      isExpired: false,
      isPermanent: true,
      urgency: 'permanent' as const,
      diffMs: Infinity,
    };
  }

  const expiryTime = new Date(expiresAt).getTime();
  const diffMs = expiryTime - now;

  if (diffMs <= 0) {
    return {
      countdownStr: '-00h : 00m : 00s',
      moreToExpireText: 'Expired (Auto-wiped)',
      isExpired: true,
      isPermanent: false,
      urgency: 'expired' as const,
      diffMs: 0,
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, '0');

  let countdownStr = '';
  if (days > 0) {
    countdownStr = `-${days}d ${pad(hours)}h : ${pad(minutes)}m : ${pad(seconds)}s`;
  } else {
    countdownStr = `-${pad(hours)}h : ${pad(minutes)}m : ${pad(seconds)}s`;
  }

  let moreToExpireText = '';
  if (days > 0) {
    moreToExpireText = `${days} day${days > 1 ? 's' : ''} ${hours > 0 ? `${hours} hr ` : ''}more to expire`;
  } else if (hours > 0) {
    moreToExpireText = `${hours} hour${hours > 1 ? 's' : ''} ${minutes > 0 ? `${minutes} min ` : ''}more to expire`;
  } else if (minutes > 0) {
    moreToExpireText = `${minutes} min${minutes > 1 ? 's' : ''} ${seconds} sec more to expire`;
  } else {
    moreToExpireText = `${seconds} sec${seconds > 1 ? 's' : ''} more to expire`;
  }

  let urgency: 'normal' | 'warning' | 'critical' = 'normal';
  if (diffMs < 15 * 60 * 1000) {
    urgency = 'critical';
  } else if (diffMs < 60 * 60 * 1000) {
    urgency = 'warning';
  }

  return {
    countdownStr,
    moreToExpireText,
    isExpired: false,
    isPermanent: false,
    urgency,
    diffMs,
  };
};

export const CustomerLicenses = () => {
  const [activeLicense, setActiveLicense] = useState<CustomerLicense | null>(null);
  const [revokedLicense, setRevokedLicense] = useState<any | null>(null);
  const [clearingRevocation, setClearingRevocation] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [keyError, setKeyError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(Date.now());
  const [downloadingFile, setDownloadingFile] = useState<string | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState<boolean>(false);
  const [hasRated, setHasRated] = useState<boolean>(false);
  const [dismissedUpdateVersion, setDismissedUpdateVersion] = useState<string | null>(null);

  const handleDismissUpdate = (pkgCode?: string, version?: string) => {
    if (pkgCode && version) {
      try {
        localStorage.setItem(`phantomlead_dismissed_update_${pkgCode}_${version}`, 'true');
      } catch {}
      setDismissedUpdateVersion(version);
    }
  };

  // Check whether to show the feedback modal automatically after purchase
  useEffect(() => {
    try {
      const isCompleted = localStorage.getItem('phantomlead_feedback_completed') === 'true';
      if (isCompleted) {
        setHasRated(true);
        return;
      }

      const postponedUntilStr = localStorage.getItem('phantomlead_feedback_postponed_until');
      if (postponedUntilStr) {
        const postponedUntil = parseInt(postponedUntilStr, 10);
        if (Date.now() < postponedUntil) {
          return; // Postponed, don't popup automatically
        }
      }

      // If customer has an active license and hasn't rated or postponed, trigger friendly prompt
      if (activeLicense && !loading) {
        const timer = setTimeout(() => {
          setIsFeedbackOpen(true);
        }, 1200);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [activeLicense, loading]);

  const handleAcknowledgeRevocation = async (licenseId: string) => {
    setClearingRevocation(true);
    try {
      // Find the license to get device_id before deleting
      const { data: lic } = await supabase.from('licenses').select('device_id').eq('id', licenseId).maybeSingle();
      if (lic?.device_id) {
        await supabase.from('devices').delete().eq('id', lic.device_id);
      }
      await supabase.from('installation_logs').delete().eq('license_id', licenseId);
      await supabase.from('licenses').delete().eq('id', licenseId);
      setRevokedLicense(null);
      fetchLicenses();
    } catch (e) {
      console.error('Error clearing revoked license:', e);
    } finally {
      setClearingRevocation(false);
    }
  };

  const handleDownload = async (installerName: string) => {
    setDownloadingFile(installerName);
    setDownloadNotice(`Fetching ${installerName}...`);
    try {
      await downloadInstaller(installerName, (state) => {
        if (state.status === 'downloading') {
          setDownloadNotice(`Downloading ${installerName} (${state.progress}%)...`);
        } else if (state.status === 'completed') {
          setDownloadNotice(`✓ Download started for ${installerName}! Check your browser downloads.`);
          setTimeout(() => setDownloadNotice(null), 5000);
        } else if (state.status === 'error') {
          setDownloadNotice('Download warning: Direct fallback initiated.');
          setTimeout(() => setDownloadNotice(null), 5000);
        }
      });
    } catch {
      setDownloadNotice('Download initiated.');
      setTimeout(() => setDownloadNotice(null), 4000);
    } finally {
      setDownloadingFile(null);
    }
  };

  // Live 1-second ticker for exact countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getInstallerInfo = (license: CustomerLicense) => {
    let installerName = 'SecureInstaller_L.exe';
    let editionLabel = 'Lifetime Edition';
    let badgeColor = 'bg-[#D4AF5A]/10 text-[#D4AF5A] light:text-[#8E6514] border-[#D4AF5A]/30';

    if (license.duration_months === -10) {
      installerName = 'SecureInstaller_T.exe';
      editionLabel = '10-Minute Demo Trial';
      badgeColor = 'bg-rose-500/15 text-rose-300 border-rose-500/40';
    } else if (license.duration_months && license.duration_months > 0) {
      installerName = 'SecureInstaller_T.exe';
      editionLabel = `${license.duration_months} Month${license.duration_months > 1 ? 's' : ''} Term`;
      badgeColor = 'bg-amber-500/15 text-amber-300 border-amber-500/40';
    } else if (license.duration_months === -2 || license.expires_at) {
      installerName = 'SecureInstaller_T.exe';
      editionLabel = license.duration_months === -2 ? 'Custom Date Time-Bomb' : 'Time-Bomb Term';
      badgeColor = 'bg-amber-500/15 text-amber-300 border-amber-500/40';
    } else if (license.duration_months === 0) {
      installerName = 'SecureInstaller_A.exe';
      editionLabel = 'Admin Managed Access';
      badgeColor = 'bg-purple-500/15 text-purple-300 border-purple-500/40';
    } else {
      installerName = 'SecureInstaller_L.exe';
      editionLabel = 'Permanent Lifetime';
      badgeColor = 'bg-[#D4AF5A]/15 text-[#E2C275] light:text-[#9A7422] border-[#D4AF5A]/40';
    }

    return { installerName, editionLabel, badgeColor };
  };

  const fetchLicenses = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    setError(null);
    setKeyError(null);

    try {
      const { data, error: queryError } = await supabase
        .from('licenses')
        .select(`
          id,
          status,
          payment_type,
          duration_months,
          issued_at,
          expires_at,
          device_id,
          payment_id,
          payments (id, amount, upi_transaction_id, submitted_at),
          packages (package_name, package_code, price, version, updated_at),
          customers (full_name, email),
          devices (registered_at, hostname)
        `)
        .order('issued_at', { ascending: false });

      if (queryError) {
        console.error('License fetch error:', queryError);
        setError(queryError.message || 'Could not retrieve active license data.');
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const now = Date.now();
      const validLicenses: CustomerLicense[] = [];
      const expiredLicenses: any[] = [];

      let foundRevoked: any = null;

      for (const lic of (data || [])) {
        const isExpired = lic.expires_at && new Date(lic.expires_at).getTime() <= now;
        const isRevoked = lic.status === 'REVOKED' || lic.status === 'EXPIRED';

        if (isRevoked) {
          if (!foundRevoked) foundRevoked = lic;
        } else if (isExpired) {
          expiredLicenses.push(lic);
        } else if (lic.status === 'ACTIVE') {
          validLicenses.push({
            ...(lic as any),
            license_key: null
          });
        }
      }

      // Only show revocation notice if the customer has no active license
      setRevokedLicense(validLicenses.length === 0 ? foundRevoked : null);

      // Do NOT silently delete expired or revoked licenses.
      // Licenses remain until the admin manually deletes them or customer acknowledges.

      if (validLicenses.length > 0) {
        const primaryLicense = validLicenses[0];
        setActiveLicense(primaryLicense);

        // Fetch decrypted activation keys via get-my-license-keys edge function
        try {
          const { data: keyData, error: keyQueryError } = await supabase.functions.invoke('get-my-license-keys', { method: 'GET' });
          if (keyQueryError) {
            console.warn('Key fetch error:', keyQueryError);
            setKeyError('License records loaded, but activation keys are unavailable.');
          } else if (keyData?.keys) {
            const keys = new Map<string, string | null>(
              (keyData.keys || []).map((entry: { license_id: string; license_key: string | null }) => [entry.license_id, entry.license_key])
            );
            const decryptedKey = keys.get(primaryLicense.id) || null;
            setActiveLicense(prev => prev ? {
              ...prev,
              license_key: decryptedKey
            } : null);
          }
        } catch (kErr) {
          console.warn('Failed to invoke get-my-license-keys:', kErr);
        }
      } else {
        setActiveLicense(null);
      }
    } catch (err: any) {
      console.error('Unexpected error loading licenses:', err);
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLicenses();
  }, []);

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[450px] space-y-4">
        <div className="w-10 h-10 border-4 border-[#D4AF5A] border-t-transparent rounded-full animate-spin shadow-[0_0_20px_rgba(212,175,90,0.4)]" />
        <p className="font-mono text-xs tracking-wider uppercase text-[#E2C275] light:text-[#9A7422]">
          Syncing cryptographic license state...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16 px-2 sm:px-4">
      {/* Top Header Deck */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D4AF5A] animate-pulse" />
            <span className="text-xs font-sans uppercase tracking-wider text-[#D4AF5A] light:text-[#8E6514] font-bold">
              License Management
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Key className="w-6 h-6 text-[#D4AF5A] light:text-[#8E6514]" />
            My License &amp; Device Lock
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => fetchLicenses(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white rounded-xl text-xs font-sans font-semibold border border-white/10 transition-all cursor-pointer disabled:opacity-50"
            title="Refresh license state"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#D4AF5A] light:text-[#8E6514] ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh Status'}</span>
          </button>
        </div>
      </div>

      {keyError && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono">
          {keyError}
        </div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-mono">
          {error}
        </div>
      )}

      {/* ========================================================================= */}
      {revokedLicense && (
        <div className="relative overflow-hidden rounded-2xl p-6 sm:p-8 border border-rose-500/40 bg-rose-950/20 shadow-xl space-y-5 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-rose-500/30 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-rose-500/20 border border-rose-500/50 flex items-center justify-center text-rose-400 shrink-0">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <span className="inline-block text-[11px] font-sans font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 mb-1">
                  License Status Notice
                </span>
                <h3 className="text-xl font-bold text-white">
                  License Revoked by Administrator
                </h3>
              </div>
            </div>

            <button
              onClick={() => handleAcknowledgeRevocation(revokedLicense.id)}
              disabled={clearingRevocation}
              className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-sans text-xs font-bold transition-all cursor-pointer shadow-lg shadow-rose-500/30 flex items-center gap-2 active:scale-95 disabled:opacity-50"
            >
              {clearingRevocation ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
              <span>{clearingRevocation ? 'Clearing...' : 'Acknowledge & Clear'}</span>
            </button>
          </div>

          <div className="p-4 rounded-xl bg-black/60 border border-white/10 space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-sans">
              <span className="text-slate-400">Package:</span>
              <span className="text-white font-semibold">{revokedLicense.packages?.package_name || 'Package'} ({revokedLicense.packages?.package_code || 'STANDARD'})</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-sans">
              <span className="text-slate-400">Status:</span>
              <span className="text-rose-400 font-bold">Revoked</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed pt-2 border-t border-white/10">
              Your license access has been revoked. All extension files on your machine were cleared. Click <strong>Acknowledge &amp; Clear</strong> above to reset your account and activate a new license.
            </p>
          </div>
        </div>
      )}

      {/* CASE 1: FRESH ACCOUNT (No active license)                                  */}
      {/* ========================================================================= */}
      {!activeLicense ? (
        <div className="relative overflow-hidden rounded-2xl bg-[#16241E] light:bg-white p-8 sm:p-12 shadow-xl border border-white/10 light:border-slate-200 text-center">
          {/* Status Icon */}
          <div className="relative mx-auto mb-6 w-16 h-16 rounded-2xl bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] light:text-[#8E6514] shadow-sm">
            <ShieldCheck className="w-8 h-8 text-[#D4AF5A] light:text-[#8E6514]" />
          </div>

          {/* Fresh Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 text-[#E2C275] light:text-[#9A7422] text-xs font-sans font-semibold mb-3">
            <span className="w-2 h-2 rounded-full bg-[#D4AF5A] animate-pulse" />
            Account Ready: 100% Clean
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight max-w-xl mx-auto mb-3">
            Your Account is Fresh &amp; Ready
          </h2>

          <p className="text-sm text-slate-400 max-w-2xl mx-auto leading-relaxed mb-8">
            You do not have any active licenses attached to this account. You can choose a package to get a license key immediately.
          </p>

          {/* 3 Status Blocks */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-4xl mx-auto mb-8 text-left">
            <div className="bg-black/60 rounded-xl p-5 border border-white/10 flex flex-col justify-between">
              <div className="flex items-center gap-2 mb-2 text-[#D4AF5A] light:text-[#8E6514]">
                <HardDrive className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Device Slot</span>
              </div>
              <div className="text-base font-bold text-white font-mono">1 PC Slot Free</div>
              <div className="text-xs text-slate-400 mt-1">Ready to link to your PC on first install</div>
            </div>

            <div className="bg-black/60 rounded-xl p-5 border border-white/10 flex flex-col justify-between">
              <div className="flex items-center gap-2 mb-2 text-[#D4AF5A] light:text-[#8E6514]">
                <ShieldCheck className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Status</span>
              </div>
              <div className="text-base font-bold text-white font-mono">Clean State</div>
              <div className="text-xs text-slate-400 mt-1">No old locks or expired trials</div>
            </div>

            <div className="bg-black/60 rounded-xl p-5 border border-white/10 flex flex-col justify-between">
              <div className="flex items-center gap-2 mb-2 text-[#D4AF5A] light:text-[#8E6514]">
                <Cpu className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Exam Assistant</span>
              </div>
              <div className="text-base font-bold text-white font-mono">SEB 3.10.2 Ready</div>
              <div className="text-xs text-slate-400 mt-1">Instant setup upon entering your license</div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/dashboard/packages"
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#D4AF5A] hover:bg-[#E2C275] text-[#111111] font-bold text-sm shadow-lg shadow-[#D4AF5A]/20 rounded-xl transition-all cursor-pointer active:scale-95"
            >
              <span>Browse Packages</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        /* ========================================================================= */
        /* CASE 2: ACTIVE LICENSE (Tactical Operations Deck)                          */
        /* ========================================================================= */
        (() => {
          const { installerName, editionLabel, badgeColor } = getInstallerInfo(activeLicense);
          const deviceData = getDeviceData(activeLicense);
          const countdown = getTimeRemaining(activeLicense.expires_at, currentTime);
          const activatedFormatted = formatFullDateTime(deviceData?.registered_at);
          const expiresFormatted = formatFullDateTime(activeLicense.expires_at);

          const pkgVersion = activeLicense.packages?.version || '2.0.0';
          const pkgCode = activeLicense.packages?.package_code || 'FULL_ACCESS';
          const isUpdateDismissed = 
            dismissedUpdateVersion === pkgVersion || 
            (typeof window !== 'undefined' && localStorage.getItem(`phantomlead_dismissed_update_${pkgCode}_${pkgVersion}`) === 'true');

          return (
            <div className="space-y-6">
              {/* ========================================================================= */}
              {/* MAJOR SOFTWARE UPDATE AVAILABLE BANNER FOR ACTIVE LICENSE HOLDERS        */}
              {/* ========================================================================= */}
              {!isUpdateDismissed && (
                <div className="relative overflow-hidden rounded-2xl border border-[#D4AF5A]/40 bg-gradient-to-r from-[#1E3028]/70 light:from-[#F5EDD4] via-slate-900/90 to-purple-950/40 p-5 sm:p-6 shadow-[0_0_35px_rgba(212,175,90,0.2)]">
                  <div className="absolute top-0 right-0 w-80 h-80 bg-[#D4AF5A]/12 light:bg-[#9A7422]/10 rounded-full blur-3xl pointer-events-none" />
                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
                    <div className="flex items-start gap-3.5">
                      <div className="w-11 h-11 rounded-xl bg-[#D4AF5A]/20 light:bg-[#9A7422]/15 border border-[#D4AF5A]/40 flex items-center justify-center text-[#E2C275] light:text-[#9A7422] shrink-0 shadow-[0_0_20px_rgba(212,175,90,0.35)]">
                        <Sparkles className="w-5 h-5 animate-pulse" />
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase bg-[#D4AF5A]/20 light:bg-[#9A7422]/15 border border-[#D4AF5A]/40 text-[#E2C275] light:text-[#9A7422] flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF5A] animate-ping" />
                            UPDATE AVAILABLE &bull; v{pkgVersion}
                          </span>
                          <span className="text-xs font-mono text-[#D4AF5A] light:text-[#8E6514] border border-[#D4AF5A]/30 bg-[#D4AF5A]/10 px-2 py-0.5 rounded-full font-bold">
                            FREE IN-PLACE UPGRADE
                          </span>
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                          New Release Live for {activeLicense.packages?.package_name || 'Your Security Suite'}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                          Version <strong>v{pkgVersion}</strong> is now deployed! Includes the new <strong>LMS Skill Assess Helper (Ctrl+U)</strong>, SEB Safe Exam Browser v3.10.x whitelist updates, and enhanced AI accuracy. Re-run your installer anytime to refresh your tools without losing your license.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <button
                        onClick={() => handleDownload(installerName)}
                        disabled={downloadingFile !== null}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4AF5A] hover:bg-[#E2C275] text-[#111111] font-bold text-xs shadow-[0_0_15px_rgba(212,175,90,0.3)] transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download Update (v{pkgVersion})</span>
                      </button>
                      <Link
                        to="/dashboard/install"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 hover:text-white font-medium text-xs border border-white/10 transition-all shadow-sm"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#D4AF5A] light:text-[#8E6514]" />
                        <span>Manual Guide</span>
                      </Link>
                      <button
                        onClick={() => handleDismissUpdate(pkgCode, pkgVersion)}
                        className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-all cursor-pointer"
                        title="Dismiss update announcement"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
              {/* Tactical Main Card */}
              <div className="relative overflow-hidden rounded-3xl glass-panel border border-white/15 p-6 sm:p-8 shadow-2xl">
                <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-[#D4AF5A]/12 via-purple-500/10 to-transparent blur-3xl pointer-events-none" />

                {/* Tactical Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D4AF5A] opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#D4AF5A]" />
                      </span>
                      <span className="text-[11px] font-mono uppercase tracking-widest font-bold text-[#E2C275] light:text-[#9A7422]">
                        ACTIVE LICENSE
                      </span>
                      <span className="text-slate-500">•</span>
                      <span className="text-xs font-mono text-slate-300">
                        {activeLicense.customers?.full_name || 'Customer'}
                      </span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                      {activeLicense.packages?.package_name || 'Software Access Package'}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${badgeColor}`}>
                      {editionLabel}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-mono bg-slate-900 text-slate-300 border border-white/10">
                      [{activeLicense.packages?.package_code || 'CODE'}]
                    </span>
                  </div>
                </div>

                {/* 3 Modular Cyber Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 py-6">
                  {/* Card 1: Cryptographic License Key Vault */}
                  <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between border border-[#D4AF5A]/30 hover:border-[#D4AF5A]/50 transition-all">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-mono uppercase font-bold text-slate-300 flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-[#D4AF5A] light:text-[#8E6514]" /> License Key
                        </span>
                        <span className="text-[10px] text-[#E2C275] light:text-[#9A7422] font-mono bg-[#1E3028] light:bg-[#F5EDD4] px-2 py-0.5 rounded border border-[#D4AF5A]/35">
                          Active
                        </span>
                      </div>

                      {activeLicense.license_key ? (
                        <div className="bg-black/70 border border-[#D4AF5A]/30 rounded-xl p-3.5 flex flex-col gap-2.5">
                          <span className="text-[#E2C275] light:text-[#9A7422] font-mono font-bold text-sm sm:text-base tracking-widest select-all break-all text-center">
                            {activeLicense.license_key}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyKey(activeLicense.license_key!)}
                            className="w-full py-2.5 rounded-xl bg-[#D4AF5A]/20 hover:bg-[#D4AF5A]/30 text-[#E2C275] light:text-[#9A7422] hover:text-white transition-all flex items-center justify-center gap-1.5 text-xs font-bold font-mono border border-[#D4AF5A]/40 cursor-pointer shadow-sm active:scale-95"
                          >
                            {copiedKey === activeLicense.license_key ? (
                              <>
                                <Check className="w-4 h-4 text-[#D4AF5A] light:text-[#8E6514]" />
                                <span>Key Copied to Clipboard!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4 text-[#D4AF5A] light:text-[#8E6514]" />
                                <span>Copy License Key</span>
                              </>
                            )}
                          </button>
                        </div>
                      ) : (
                        <div className="text-xs text-slate-500 italic py-4 text-center">Key unavailable</div>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-3 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF5A] light:text-[#8E6514] shrink-0" />
                      <span>Paste into SecureInstaller when prompted</span>
                    </div>
                  </div>

                  {/* Card 2: Hardware Lock & Machine Radar */}
                  <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between border border-blue-500/30 hover:border-blue-400/50 transition-all">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-mono uppercase font-bold text-slate-300 flex items-center gap-1.5">
                          <Laptop className="w-4 h-4 text-blue-400" /> Hardware Binding
                        </span>
                        <span className="text-[10px] text-blue-300 font-mono bg-blue-950/60 px-2 py-0.5 rounded border border-blue-800/50">
                          Slot 1/1
                        </span>
                      </div>

                      {activatedFormatted ? (
                        <div className="bg-black/70 border border-blue-500/30 rounded-xl p-3.5 space-y-2">
                          <div className="flex items-center gap-2 text-xs font-mono text-slate-200">
                            <span className="w-2 h-2 rounded-full bg-blue-400" />
                            <span className="text-slate-400">Activated:</span>
                            <strong className="text-white">{activatedFormatted}</strong>
                          </div>
                          {deviceData?.hostname && (
                            <div className="text-xs font-mono text-blue-300 bg-blue-950/40 px-2 py-1 rounded-lg border border-blue-800/40 truncate">
                              💻 Host: {deviceData.hostname}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="bg-amber-950/20 border border-amber-500/30 rounded-xl p-3.5 space-y-1.5">
                          <div className="text-amber-400 text-xs font-semibold flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                            Pending First PC Setup
                          </div>
                          <div className="text-[11px] text-slate-400 leading-relaxed">
                            Will bind to your computer upon entering key in SecureInstaller
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="text-[11px] text-slate-400 mt-3 flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span>Strict 1-Computer Device Lock</span>
                    </div>
                  </div>

                  {/* Card 3: Expiry Reactor & Live Countdown */}
                  <div className={`rounded-2xl p-5 flex flex-col justify-between transition-all border ${
                    countdown.urgency === 'critical'
                      ? 'bg-rose-950/30 border-rose-500/50 shadow-[0_0_20px_rgba(244,63,94,0.2)]'
                      : countdown.urgency === 'warning'
                      ? 'bg-amber-950/30 border-amber-500/50 shadow-[0_0_20px_rgba(245,158,11,0.2)]'
                      : 'glass-panel border-[#D4AF5A]/30 hover:border-[#D4AF5A]/50'
                  }`}>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-mono uppercase font-bold text-slate-300 flex items-center gap-1.5">
                          <Clock className={`w-4 h-4 ${countdown.urgency === 'critical' ? 'text-rose-400 animate-spin' : countdown.urgency === 'warning' ? 'text-amber-400' : 'text-[#D4AF5A] light:text-[#8E6514]'}`} />
                          Time Remaining
                        </span>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                          countdown.urgency === 'critical'
                            ? 'bg-rose-950/80 text-rose-300 border-rose-700/60'
                            : countdown.urgency === 'warning'
                            ? 'bg-amber-950/80 text-amber-300 border-amber-700/60'
                            : 'bg-[#1E3028] light:bg-[#F5EDD4] text-[#E2C275] light:text-[#9A7422] border-[#D4AF5A]/35'
                        }`}>
                          Live Clock
                        </span>
                      </div>

                      <div className={`rounded-xl p-3.5 text-center ${
                        countdown.urgency === 'critical'
                          ? 'bg-rose-950/50 border border-rose-800/60'
                          : countdown.urgency === 'warning'
                          ? 'bg-amber-950/50 border border-amber-800/60'
                          : 'bg-black/70 border border-[#D4AF5A]/30'
                      }`}>
                        <div className={`font-mono font-black text-xl sm:text-2xl tracking-wider tabular-nums ${
                          countdown.urgency === 'critical'
                            ? 'text-rose-400 animate-pulse'
                            : countdown.urgency === 'warning'
                            ? 'text-amber-400'
                            : countdown.isPermanent
                            ? 'text-[#E2C275] light:text-[#9A7422] text-lg'
                            : 'text-[#D4AF5A] light:text-[#8E6514]'
                        }`}>
                          {countdown.countdownStr}
                        </div>
                        <div className={`text-xs mt-1 font-semibold ${
                          countdown.urgency === 'critical'
                            ? 'text-rose-300'
                            : countdown.urgency === 'warning'
                            ? 'text-amber-300'
                            : countdown.isPermanent
                            ? 'text-[#E2C275] light:text-[#9A7422]'
                            : 'text-slate-300'
                        }`}>
                          {countdown.moreToExpireText}
                        </div>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-400 mt-3 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                      <span>
                        {expiresFormatted ? `Expires: ${expiresFormatted}` : 'Permanent (No Expiry)'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Download Notice Banner */}
                {downloadNotice && (
                  <div className="p-3.5 rounded-xl bg-[#D4AF5A]/15 border border-[#D4AF5A]/40 text-[#E2C275] light:text-[#9A7422] text-xs font-mono flex items-center gap-2 animate-in fade-in duration-200 mb-4">
                    {downloadingFile ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#D4AF5A] light:text-[#8E6514] shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-[#D4AF5A] light:text-[#8E6514] shrink-0" />
                    )}
                    <span>{downloadNotice}</span>
                  </div>
                )}

                {/* Bottom Dock Action Bar */}
                <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleDownload(installerName)}
                      disabled={downloadingFile === installerName}
                      className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-gradient-to-r from-[#D4AF5A] via-[#E2C275] to-[#C49A3E] hover:from-[#E2C275] hover:to-[#D4AF5A] text-slate-950 rounded-xl font-bold text-sm shadow-lg shadow-[#D4AF5A]/25 transition-all hover:scale-[1.02] cursor-pointer active:scale-95 disabled:opacity-75 disabled:cursor-wait"
                    >
                      {downloadingFile === installerName ? (
                        <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                      ) : (
                        <Download className="w-4 h-4 text-slate-950" />
                      )}
                      <span>{downloadingFile === installerName ? 'Downloading Executable...' : `Download ${installerName}`}</span>
                      <span className="text-xs font-bold text-slate-950 bg-white/40 px-2 py-0.5 rounded ml-1 border border-black/15">
                        {editionLabel}
                      </span>
                    </button>

                    {/* Customer Invoice Download Action */}
                    <button
                      type="button"
                      onClick={() => {
                        const isFreePlan = activeLicense.payment_type === 'FREE' || !activeLicense.payment_id;
                        const actualAmount = isFreePlan 
                          ? 0 
                          : Number(activeLicense.payments?.amount ?? activeLicense.packages?.price ?? 2000);
                        const actualTxnRef = activeLicense.payments?.upi_transaction_id 
                          || (isFreePlan ? `COMPLIMENTARY-${activeLicense.id.substring(0, 8).toUpperCase()}` : activeLicense.id.substring(0, 16).toUpperCase());

                        const invoiceDoc = generatePhantomInvoicePDF({
                          invoiceNumber: `PL-INV-${activeLicense.id.substring(0, 8).toUpperCase()}`,
                          date: new Date(activeLicense.payments?.submitted_at || activeLicense.issued_at || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
                          customerName: activeLicense.customers?.full_name || 'Verified Client',
                          customerEmail: activeLicense.customers?.email || 'Registered Candidate',
                          packageName: activeLicense.packages?.package_name || 'PhantomLead Security Package',
                          packageCode: activeLicense.packages?.package_code || 'SECURITY_SUITE',
                          amount: actualAmount,
                          tax: 0,
                          total: actualAmount,
                          currency: 'INR',
                          transactionRef: actualTxnRef,
                          paymentMethod: isFreePlan ? 'Admin Complimentary Grant (₹0)' : 'UPI / Direct Clearance',
                          isFree: isFreePlan,
                          licenseKey: activeLicense.license_key || undefined,
                        });
                        invoiceDoc.save(`PhantomLead-Invoice-${activeLicense.packages?.package_code || 'ENTITLEMENT'}.pdf`);
                      }}
                      className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#D4AF5A]/12 light:bg-[#9A7422]/10 hover:bg-[#D4AF5A]/20 light:bg-[#9A7422]/15 text-[#E2C275] light:text-[#9A7422] hover:text-[#EAE6D8] light:text-[#785819] border border-[#D4AF5A]/35 text-sm font-medium transition-all cursor-pointer shadow-sm shadow-[#D4AF5A]/10 active:scale-95"
                    >
                      <FileText className="w-4 h-4 text-[#D4AF5A] light:text-[#8E6514]" />
                      <span>Download Invoice PDF</span>
                    </button>
                  </div>

                  {(activeLicense.expires_at || activeLicense.duration_months === -10 || (activeLicense.duration_months && activeLicense.duration_months > 0)) && (
                    <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5 rounded-xl max-w-md">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>
                        <strong>License Notice:</strong> Upon expiration, access to the software will end and your device lock will be freed automatically.
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()
      )}

      {/* Package-Specific Assistant Tools & Hotkeys Manual Deck */}
      {activeLicense && (
        <PackageToolsUsageCard
          packageCode={activeLicense.packages?.package_code}
          packageName={activeLicense.packages?.package_name}
          customerName={activeLicense.customers?.full_name}
        />
      )}

      {/* Customer Feedback & Star Rating Showcase Box */}
      {activeLicense && (
        <FeedbackSummaryCard
          hasRated={hasRated}
          onOpenFeedback={() => setIsFeedbackOpen(true)}
        />
      )}

      {/* Interactive Feedback & Star Rating Modal */}
      {activeLicense && (
        <FeedbackModal
          isOpen={isFeedbackOpen}
          onClose={() => setIsFeedbackOpen(false)}
          customerId={activeLicense.id}
          customerEmail={activeLicense.customers?.email}
          customerName={activeLicense.customers?.full_name}
          licenseId={activeLicense.id}
          packageName={activeLicense.packages?.package_name}
          onSubmitted={() => {
            setHasRated(true);
          }}
        />
      )}

      <HowItWorksCard />
    </div>
  );
};
