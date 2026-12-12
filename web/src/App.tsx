import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from './services/supabase';
import { 
  Shield, Key, Package, LogOut, LayoutDashboard, User, CreditCard, 
  Users, Settings, Menu, X, BookOpen,
  ArrowRight, Laptop, Zap, ShieldCheck, Activity, CheckCircle2,
  Radio, Star
} from 'lucide-react';
import { AdminPayments } from './pages/admin/AdminPayments';
import { AdminPackages } from './pages/admin/AdminPackages';
import { AdminLicenses } from './pages/admin/AdminLicenses';
import { AdminCustomers } from './pages/admin/AdminCustomers';
import { AdminSettings } from './pages/admin/AdminSettings';
import { AdminWipeFolders } from './pages/admin/AdminWipeFolders';
import { AdminDevices } from './pages/admin/AdminDevices';
import { CustomerPackages } from './pages/CustomerPackages';
import { CustomerInstallation } from './pages/CustomerInstallation';
import { CustomerLicenses } from './pages/CustomerLicenses';
import { CustomerReviews } from './pages/CustomerReviews';
import { BlockedPage } from './pages/BlockedPage';
import { PackageToolsUsageCard } from './components/PackageToolsUsageCard';
import { OnboardingModal } from './components/OnboardingModal';
import { PageTransitionLoader } from './components/PageTransitionLoader';
import { MatrixBackground } from './components/MatrixBackground';
import { AnimatedGlow } from './components/AnimatedGlow';
import { ThemeProvider } from './context/ThemeContext';
import { ThemeToggle } from './components/ThemeToggle';

// Strict 1st-time only greeting dispatcher (permanently recorded across logins)
const dispatchGreetingEmail = async (user: any) => {
  if (!user || !user.email) return;

  const email = user.email;
  const storageKey = `login_welcome_email_sent_${email}`;

  // 1. Instant check in localStorage across all browser sessions
  try {
    if (localStorage.getItem(storageKey)) {
      return; // Already sent permanently, never send again!
    }
  } catch {
    // Ignore storage issues
  }

  // 2. Check if user is newly created or existing user
  // If user was created more than 2 minutes ago or has logged in previously, do not send!
  if (user.created_at) {
    const createdAtTime = new Date(user.created_at).getTime();
    const nowTime = Date.now();
    const ageInMinutes = (nowTime - createdAtTime) / (1000 * 60);

    // If account was created more than 10 minutes ago, treat as returning user and permanently mark sent
    if (ageInMinutes > 10) {
      try {
        localStorage.setItem(storageKey, 'true');
      } catch {}
      return;
    }
  }

  // 3. Mark in localStorage BEFORE network request to guarantee no race condition / duplicates
  try {
    localStorage.setItem(storageKey, 'true');
  } catch {}

  const apiUrl = typeof window !== 'undefined' && window.location.hostname !== 'localhost'
    ? '/api/send-invoice'
    : 'http://localhost:3001/api/send-invoice';

  try {
    await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        toEmail: email,
        toName: user.user_metadata?.full_name || email.split('@')[0],
        isWelcome: true,
        timestamp: new Date().toISOString(),
      }),
    });
    console.log(`[1st-Time Welcome Email Dispatched] to new user: ${email}`);
  } catch (err) {
    console.warn('[Welcome notice error]:', err);
  }
};

const Login = () => {
  const [googleLoading, setGoogleLoading] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'error' | 'success'; message: string } | null>(null);

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setNotice(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`
      }
    });
    if (error) {
      setGoogleLoading(false);
      setNotice({ kind: 'error', message: error.message });
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden bg-[#0C1612] light:bg-[#F6F4EC]">
      {/* Full-bleed Ambient Video Background */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-25 light:opacity-[0.06] grayscale contrast-125 scale-105"
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_063509_7d167302-4fd4-480b-8260-18ab572333d4.mp4"
      />
      
      {/* Soft Obsidian Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0C1612] via-[#0C1612]/60 to-[#0C1612]/85 light:from-[#F6F4EC] light:via-[#F6F4EC]/70 light:to-[#F6F4EC]/90 pointer-events-none z-[1]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,90,0.08)_0%,rgba(12,22,18,0.9)_100%)] light:bg-[radial-gradient(circle_at_center,rgba(154,116,34,0.06)_0%,rgba(246,244,236,0.92)_100%)] pointer-events-none z-[1]" />

      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md relative overflow-hidden rounded-3xl motionsites-glass p-8 sm:p-10 z-10 ms-animate-in">
        <div className="relative z-10">
          <div className="flex justify-center mb-6">
            <div className="relative w-20 h-20">
              <img 
                src="/logo.jpg" 
                alt="Logo" 
                className="w-full h-full rounded-2xl border border-[#EAE6D8]/20 light:border-slate-900/15 object-cover relative z-10" 
              />
              <div className="absolute inset-[-4px] rounded-2xl border border-[#D4AF5A]/45 light:border-[#9A7422]/45 z-0 animate-pulse" />
            </div>
          </div>

          <div className="text-center mb-7">
            <div className="flex items-center justify-center mb-2.5">
              <span className="inline-flex items-center gap-2 text-[10px] font-mono font-bold tracking-[0.2em] uppercase text-[#D4AF5A] light:text-[#8E6514] bg-[#D4AF5A]/10 light:bg-[#9A7422]/10 border border-[#D4AF5A]/30 light:border-[#9A7422]/30 px-3 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF5A] light:bg-[#9A7422] animate-pulse" />
                <span>SENTINEL SECURE RUNTIME</span>
              </span>
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#EAE6D8] light:text-[#12211B]">
              Phantom<span className="text-[#D4AF5A] light:text-[#9A7422]">Lead</span>
            </h2>
            <p className="text-[#B5BCAD] light:text-slate-600 mt-1.5 text-xs font-sans leading-relaxed">
              Safe Exam Browser Assistant • Hardware Verified Licensing
            </p>
          </div>

          {/* Google 1-Click Sign-In Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading}
            className="w-full py-3.5 px-5 bg-[#D4AF5A] hover:bg-[#E2C275] text-[#111111] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-3.5 transition-all cursor-pointer active:scale-[0.98] shadow-[0_6px_24px_rgba(212,175,90,0.28)] disabled:opacity-60 group"
          >
            <svg className="w-5 h-5 shrink-0 group-hover:scale-105 transition-transform" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>
              {googleLoading ? 'Connecting...' : 'Sign In with Google'}
            </span>
          </button>

          {notice && (
            <div className={`mt-5 p-3.5 rounded-xl text-xs font-sans text-center ${notice.kind === 'error' ? 'bg-rose-500/15 border border-rose-500/40 text-rose-300 light:text-rose-700' : 'bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 text-[#E2C275] light:text-[#9A7422]'}`}>
              {notice.message}
            </div>
          )}

          {/* Security Trust Badges */}
          <div className="mt-8 pt-6 border-t border-white/10 light:border-slate-200 flex flex-col items-center gap-2 text-slate-400 light:text-slate-600 text-xs text-center font-sans">
            <div className="flex items-center gap-2 text-slate-300 light:text-slate-700 font-medium">
              <Shield className="w-4 h-4 text-[#D4AF5A] light:text-[#9A7422]" />
              <span>Safe Exam Browser 3.10.2 • 1 PC Device Lock</span>
            </div>
            <p className="text-[11px] text-slate-400 light:text-slate-500">
              Encrypted credentials with instant cryptographic workstation binding.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const useHasActiveLicense = (isAdmin: boolean) => {
  const [hasActiveLicense, setHasActiveLicense] = useState(false);
  const [activeLicenseCount, setActiveLicenseCount] = useState(0);
  const [checkingLicense, setCheckingLicense] = useState(true);

  useEffect(() => {
    let isCurrent = true;

    const checkActiveLicense = async () => {
      try {
        if (isAdmin) {
          const { count, error } = await supabase
            .from('licenses')
            .select('id', { count: 'exact', head: true })
            .eq('status', 'ACTIVE');
          if (isCurrent) {
            setActiveLicenseCount(error ? 0 : count ?? 0);
            setHasActiveLicense(!error && (count ?? 0) > 0);
          }
          return;
        }

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: customer } = await supabase
          .from('customers')
          .select('id')
          .eq('user_id', user.id)
          .maybeSingle();
        if (!customer) return;

        const { data: licenses, error } = await supabase
          .from('licenses')
          .select('id, duration_months, payment_type, expires_at, packages(package_name, package_code)')
          .eq('customer_id', customer.id)
          .eq('status', 'ACTIVE');

        const now = Date.now();
        const validLicenses: any[] = [];
        if (!error && licenses) {
          for (const lic of licenses) {
            // Only count non-expired licenses as active
            if (!(lic.expires_at && new Date(lic.expires_at).getTime() <= now)) {
              validLicenses.push(lic);
            }
          }
        }

        if (isCurrent) {
          setActiveLicenseCount(validLicenses.length);
          setHasActiveLicense(validLicenses.length > 0);
          if (validLicenses.length > 0) {
            (window as any).activeLicenseDetails = validLicenses[0];
          } else {
            (window as any).activeLicenseDetails = null;
          }
        }
      } catch (error) {
        console.error('Failed to check active license:', error);
      } finally {
        if (isCurrent) setCheckingLicense(false);
      }
    };

    checkActiveLicense();
    return () => { isCurrent = false; };
  }, [isAdmin]);

  return { hasActiveLicense, activeLicenseCount, checkingLicense };
};

const DashboardLayout = ({ children, title, isAdmin, isActualAdmin }: { children: React.ReactNode, title: string, isAdmin?: boolean, isActualAdmin?: boolean }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { hasActiveLicense } = useHasActiveLicense(isAdmin || false);
  const [userName, setUserName] = useState('');
  const location = useLocation();
  const isCurrent = (path: string) => location.pathname === path;

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        supabase.from('customers').select('full_name').eq('user_id', user.id).single().then(({ data }) => {
          if (data && data.full_name) {
            setUserName(data.full_name);
          } else {
            setUserName(user.email?.split('@')[0] || 'User');
          }
        });
      }
    });
  }, []);
  
  return (
    <div className="min-h-screen bg-transparent text-[#EAE6D8] light:text-[#12211B] flex relative overflow-x-hidden">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-[#0C1612]/80 z-40 md:hidden backdrop-blur-md transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Obsidian & Deep Moss Sidebar */}
      <aside className={`fixed inset-y-0 left-0 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 z-50 w-64 bg-[#16241E] light:bg-white border-r border-[#EAE6D8]/10 light:border-slate-200 flex flex-col transition-transform duration-200 ease-out`}>
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-[#EAE6D8]/10 light:border-slate-200 bg-[#0F1C17] light:bg-[#F5EDD4]/70">
          <div className="flex items-center gap-3">
            <div className="relative w-8 h-8 shrink-0">
              <img src="/logo.jpg" alt="Logo" className="w-full h-full rounded-lg border border-[#D4AF5A]/60 object-cover relative z-10" />
            </div>
            <div className="flex flex-col">
              <span className="font-sans font-extrabold uppercase text-lg tracking-wider text-[#EAE6D8] light:text-[#12211B] leading-none">
                Phantom<span className="text-[#D4AF5A] light:text-[#9A7422]">Lead</span>
              </span>
              <span className="text-[9px] font-mono tracking-[0.2em] uppercase text-[#D4AF5A] light:text-[#9A7422] font-bold mt-0.5">
                OBSIDIAN // SENTINEL
              </span>
            </div>
          </div>

          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-[#B5BCAD] hover:text-[#EAE6D8] light:text-slate-600 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-3.5 space-y-1.5 overflow-y-auto">
          {isAdmin ? (
            <>
              <div className="px-3 py-1.5 text-[11px] font-sans uppercase tracking-wider text-slate-400 font-bold">
                Admin Menu
              </div>
              <Link 
                to="/admin" 
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center px-3.5 py-2.5 rounded-xl transition-all group font-sans text-xs sm:text-sm font-semibold ${
                  isCurrent('/admin') 
                    ? 'bg-[#D4AF5A]/15 text-[#E2C275] light:text-[#9A7422] border border-[#D4AF5A]/30' 
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <LayoutDashboard className={`w-4 h-4 mr-3 transition-transform group-hover:scale-105 ${isCurrent('/admin') ? 'text-[#D4AF5A] light:text-[#8E6514]' : 'text-slate-400 group-hover:text-[#D4AF5A]'}`} />
                Dashboard Overview
              </Link>
              <Link 
                to="/admin/licenses" 
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center px-3.5 py-2.5 rounded-xl transition-all group font-sans text-xs sm:text-sm font-semibold ${
                  isCurrent('/admin/licenses') 
                    ? 'bg-[#D4AF5A]/15 text-[#E2C275] light:text-[#9A7422] border border-[#D4AF5A]/30' 
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <Key className={`w-4 h-4 mr-3 transition-transform group-hover:scale-105 ${isCurrent('/admin/licenses') ? 'text-[#D4AF5A] light:text-[#8E6514]' : 'text-slate-400 group-hover:text-[#D4AF5A]'}`} />
                Licenses
              </Link>
              <Link 
                to="/admin/packages" 
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center px-3.5 py-2.5 rounded-xl transition-all group font-sans text-xs sm:text-sm font-semibold ${
                  isCurrent('/admin/packages') 
                    ? 'bg-[#D4AF5A]/15 text-[#E2C275] light:text-[#9A7422] border border-[#D4AF5A]/30' 
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <Package className={`w-4 h-4 mr-3 transition-transform group-hover:scale-105 ${isCurrent('/admin/packages') ? 'text-[#D4AF5A] light:text-[#8E6514]' : 'text-slate-400 group-hover:text-[#D4AF5A]'}`} />
                Packages
              </Link>
              <Link 
                to="/admin/payments" 
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center px-3.5 py-2.5 rounded-xl transition-all group font-sans text-xs sm:text-sm font-semibold ${
                  isCurrent('/admin/payments') 
                    ? 'bg-[#D4AF5A]/15 text-[#E2C275] light:text-[#9A7422] border border-[#D4AF5A]/30' 
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <CreditCard className={`w-4 h-4 mr-3 transition-transform group-hover:scale-105 ${isCurrent('/admin/payments') ? 'text-[#D4AF5A] light:text-[#8E6514]' : 'text-slate-400 group-hover:text-[#D4AF5A]'}`} />
                Payments
              </Link>
              <Link 
                to="/admin/customers" 
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center px-3.5 py-2.5 rounded-xl transition-all group font-sans text-xs sm:text-sm font-semibold ${
                  isCurrent('/admin/customers') 
                    ? 'bg-[#D4AF5A]/15 text-[#E2C275] light:text-[#9A7422] border border-[#D4AF5A]/30' 
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <Users className={`w-4 h-4 mr-3 transition-transform group-hover:scale-105 ${isCurrent('/admin/customers') ? 'text-[#D4AF5A] light:text-[#8E6514]' : 'text-slate-400 group-hover:text-[#D4AF5A]'}`} />
                Customers
              </Link>
              <Link 
                to="/admin/devices" 
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center px-3.5 py-2.5 rounded-xl transition-all group font-sans text-xs sm:text-sm font-semibold ${
                  isCurrent('/admin/devices') 
                    ? 'bg-[#D4AF5A]/15 light:bg-[#9A7422]/12 text-[#E2C275] light:text-[#9A7422] border border-[#D4AF5A]/35 shadow-sm shadow-[#D4AF5A]/10' 
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <Radio className={`w-4 h-4 mr-3 transition-transform group-hover:scale-105 ${isCurrent('/admin/devices') ? 'text-[#D4AF5A] light:text-[#8E6514] animate-pulse' : 'text-slate-400 group-hover:text-[#D4AF5A] light:text-[#8E6514]'}`} />
                Telemetry Radar
              </Link>
              <Link 
                to="/admin/settings" 
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center px-3.5 py-2.5 rounded-xl transition-all group font-sans text-xs sm:text-sm font-semibold ${
                  isCurrent('/admin/settings') 
                    ? 'bg-[#D4AF5A]/15 text-[#E2C275] light:text-[#9A7422] border border-[#D4AF5A]/30' 
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <Settings className={`w-4 h-4 mr-3 transition-transform group-hover:scale-105 ${isCurrent('/admin/settings') ? 'text-[#D4AF5A] light:text-[#8E6514]' : 'text-slate-400 group-hover:text-[#D4AF5A]'}`} />
                Settings
              </Link>
              <Link 
                to="/admin/reviews" 
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center px-3.5 py-2.5 rounded-xl transition-all group font-sans text-xs sm:text-sm font-semibold ${
                  isCurrent('/admin/reviews') 
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm shadow-amber-500/10' 
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <Star className={`w-4 h-4 mr-3 transition-transform group-hover:scale-105 ${isCurrent('/admin/reviews') ? 'text-amber-400 fill-amber-400' : 'text-slate-400 group-hover:text-amber-400'}`} />
                Moderate Reviews
              </Link>
              <div className="pt-3 mt-3 border-t border-white/10">
                <Link 
                  to="/dashboard" 
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center px-3.5 py-2.5 text-slate-300 hover:bg-white/[0.06] rounded-xl transition-all border border-white/10 font-sans text-xs sm:text-sm font-semibold"
                >
                  <User className="w-4 h-4 mr-3 text-[#D4AF5A] light:text-[#8E6514]" /> Switch to User View
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="px-3 py-1.5 text-[11px] font-sans uppercase tracking-wider text-slate-400 font-bold">
                Navigation
              </div>
              <Link 
                to="/dashboard" 
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center px-3.5 py-2.5 rounded-xl transition-all group font-sans text-xs sm:text-sm font-semibold ${
                  isCurrent('/dashboard') 
                    ? 'bg-[#D4AF5A]/15 text-[#E2C275] light:text-[#9A7422] border border-[#D4AF5A]/30' 
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <LayoutDashboard className={`w-4 h-4 mr-3 transition-transform group-hover:scale-105 ${isCurrent('/dashboard') ? 'text-[#D4AF5A] light:text-[#8E6514]' : 'text-slate-400 group-hover:text-[#D4AF5A]'}`} />
                Dashboard
              </Link>
              <Link 
                to="/dashboard/licenses" 
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center px-3.5 py-2.5 rounded-xl transition-all group font-sans text-xs sm:text-sm font-semibold ${
                  isCurrent('/dashboard/licenses') 
                    ? 'bg-[#D4AF5A]/15 text-[#E2C275] light:text-[#9A7422] border border-[#D4AF5A]/30' 
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <Key className={`w-4 h-4 mr-3 transition-transform group-hover:scale-105 ${isCurrent('/dashboard/licenses') ? 'text-[#D4AF5A] light:text-[#8E6514]' : 'text-slate-400 group-hover:text-[#D4AF5A]'}`} />
                My License
              </Link>
              <Link 
                to="/dashboard/packages" 
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center px-3.5 py-2.5 rounded-xl transition-all group font-sans text-xs sm:text-sm font-semibold ${
                  isCurrent('/dashboard/packages') 
                    ? 'bg-[#D4AF5A]/15 text-[#E2C275] light:text-[#9A7422] border border-[#D4AF5A]/30' 
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <Package className={`w-4 h-4 mr-3 transition-transform group-hover:scale-105 ${isCurrent('/dashboard/packages') ? 'text-[#D4AF5A] light:text-[#8E6514]' : 'text-slate-400 group-hover:text-[#D4AF5A]'}`} />
                Buy Packages
              </Link>
              <Link 
                to="/dashboard/reviews" 
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center px-3.5 py-2.5 rounded-xl transition-all group font-sans text-xs sm:text-sm font-semibold ${
                  isCurrent('/dashboard/reviews') 
                    ? 'bg-[#D4AF5A]/15 text-[#E2C275] light:text-[#9A7422] border border-[#D4AF5A]/30' 
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <Star className={`w-4 h-4 mr-3 transition-transform group-hover:scale-105 ${isCurrent('/dashboard/reviews') ? 'text-amber-400 fill-amber-400' : 'text-slate-400 group-hover:text-amber-400'}`} />
                Reviews &amp; Ratings
              </Link>
              {hasActiveLicense && (
                <Link 
                  to="/dashboard/install" 
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center px-3.5 py-2.5 rounded-xl transition-all group font-sans text-xs sm:text-sm font-semibold ${
                    isCurrent('/dashboard/install') 
                      ? 'bg-[#D4AF5A]/15 text-[#E2C275] light:text-[#9A7422] border border-[#D4AF5A]/30' 
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  <BookOpen className={`w-4 h-4 mr-3 transition-transform group-hover:scale-105 ${isCurrent('/dashboard/install') ? 'text-[#D4AF5A] light:text-[#8E6514]' : 'text-slate-400 group-hover:text-[#D4AF5A]'}`} />
                  Installation Manual
                </Link>
              )}
              {isActualAdmin && (
                <div className="pt-3 mt-3 border-t border-white/10">
                  <Link 
                    to="/admin" 
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center px-3.5 py-2.5 text-[#D4AF5A] light:text-[#8E6514] hover:bg-[#D4AF5A]/10 rounded-xl transition-all border border-[#D4AF5A]/30 font-sans text-xs sm:text-sm font-semibold"
                  >
                    <Shield className="w-4 h-4 mr-3" /> Back to Admin
                  </Link>
                </div>
              )}
            </>
          )}
        </nav>

        {/* User Footer / Logout */}
        <div className="p-3.5 border-t border-[#EAE6D8]/10 light:border-slate-200 bg-[#0F1C17] light:bg-slate-50">
          <button 
            onClick={() => supabase.auth.signOut()}
            className="flex items-center justify-center w-full px-4 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 light:text-rose-700 hover:text-rose-200 border border-rose-500/30 rounded-xl text-xs sm:text-sm font-semibold transition-all group cursor-pointer shadow-sm active:scale-95"
          >
            <LogOut className="w-4 h-4 mr-2 text-rose-400 group-hover:-translate-x-0.5 transition-transform" /> 
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        {/* Top Navbar */}
        <header className="h-16 bg-[#16241E]/90 light:bg-white/90 backdrop-blur-xl border-b border-[#EAE6D8]/10 light:border-slate-200 flex items-center justify-between px-4 sm:px-6 relative z-10">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden text-[#B5BCAD] hover:text-[#EAE6D8] light:text-slate-600 p-1">
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-base sm:text-lg font-sans font-bold text-[#EAE6D8] light:text-[#12211B] truncate flex items-center gap-2">
              <span>{title}</span>
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-[#1E3028] light:bg-[#F5EDD4] border border-[#D4AF5A]/30 text-xs font-sans">
              <span className="w-2 h-2 rounded-full bg-[#D4AF5A] animate-pulse" />
              <span className="text-[#D4AF5A] light:text-[#9A7422] font-semibold">SEB 3.10.2 Ready</span>
            </div>

            <ThemeToggle />

            <div className="flex items-center gap-2.5 pl-2 border-l border-[#EAE6D8]/10 light:border-slate-200">
              <span className="text-xs font-sans text-[#B5BCAD] light:text-slate-600 hidden sm:block max-w-[140px] truncate">
                {userName}
              </span>
              <div className="w-8 h-8 rounded-full bg-[#D4AF5A]/15 border border-[#D4AF5A]/40 flex items-center justify-center">
                <User className="w-4 h-4 text-[#D4AF5A] light:text-[#9A7422]" />
              </div>

              {/* 1-Click Top Navbar Sign Out Button */}
              <button
                onClick={() => supabase.auth.signOut()}
                title="Sign Out"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 light:text-rose-700 border border-rose-500/30 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-sm active:scale-95 ml-1"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-400" />
                <span className="hidden md:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Page Body */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto w-full max-w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

const CustomerDashboard = ({ isActualAdmin }: { isActualAdmin?: boolean }) => {
  const { hasActiveLicense, activeLicenseCount, checkingLicense } = useHasActiveLicense(false);
  const licenseDetails = (window as any).activeLicenseDetails;

  return (
    <DashboardLayout title="Dashboard" isAdmin={false} isActualAdmin={isActualAdmin}>
      <div className="space-y-6 max-w-6xl mx-auto pb-8 ms-animate-in">
        {/* Forest Night & Gold Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl motionsites-glass p-6 sm:p-8 border border-[#D4AF5A]/20">
          {/* Subtle Ambient Video Overlay */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20 light:opacity-[0.04]">
            <video
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover grayscale contrast-125 scale-110"
              src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_063509_7d167302-4fd4-480b-8260-18ab572333d4.mp4"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#16241E] via-[#16241E]/92 to-transparent light:from-white light:via-white/95 pointer-events-none" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#D4AF5A] light:text-[#9A7422] bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 px-3 py-1 rounded-full flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF5A] animate-pulse" />
                  SEB v3.10.2 VERIFIED
                </span>
                <span className="text-[11px] font-mono text-[#EAE6D8] light:text-[#12211B] bg-[#1E3028] light:bg-[#F5EDD4] border border-[#EAE6D8]/15 light:border-[#D4AF5A]/40 px-3 py-1 rounded-full">
                  1-PC HWID LOCKED
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#EAE6D8] light:text-[#12211B] tracking-tight leading-tight">
                Candidate <span className="text-gradient-gold">Exam Workstation</span>
              </h1>

              <p className="text-xs sm:text-sm text-[#B5BCAD] light:text-slate-600 leading-relaxed font-sans">
                Next-generation automated examination assistance with active memory safeguards, zero-trace execution, and live cryptographic authorization.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link 
                to="/dashboard/packages" 
                className="px-5 py-3 bg-[#D4AF5A] hover:bg-[#E2C275] text-[#111111] rounded-xl text-xs sm:text-sm font-extrabold shadow-[0_6px_20px_rgba(212,175,90,0.28)] transition-all cursor-pointer active:scale-95 flex items-center gap-2"
              >
                <Package className="w-4 h-4" />
                <span>Browse Packages</span>
              </Link>
              <Link 
                to="/dashboard/licenses" 
                className="px-5 py-3 bg-[#1E3028] hover:bg-[#24382F] text-[#EAE6D8] light:bg-[#F5EDD4] light:hover:bg-[#EBD8A6] light:text-[#12211B] rounded-xl text-xs sm:text-sm font-semibold border border-[#EAE6D8]/15 light:border-[#D4AF5A]/40 transition-all flex items-center gap-2"
              >
                <Key className="w-4 h-4 text-[#D4AF5A] light:text-[#9A7422]" />
                <span>My License</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Compact, Clean Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Card 1: License Status */}
          <div className="rounded-2xl motionsites-glass p-5 flex flex-col justify-between group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">License Status</span>
              <div className="w-8 h-8 rounded-lg bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] light:text-[#8E6514]">
                <Key className="w-4 h-4" />
              </div>
            </div>
            <div className="my-3">
              <div className="text-2xl font-black text-white tracking-tight">
                {checkingLicense ? 'Checking...' : hasActiveLicense ? `${activeLicenseCount} Active` : 'No License'}
              </div>
              <div className="text-xs text-slate-400 mt-1">
                {checkingLicense ? 'Verifying status...' : hasActiveLicense ? (
                  <span className="text-[#D4AF5A] light:text-[#8E6514] font-medium flex items-center gap-1.5 font-mono">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Bound &amp; Authorized
                  </span>
                ) : 'Select a package to activate'}
              </div>
            </div>
            <Link to="/dashboard/licenses" className="text-xs text-[#D4AF5A] light:text-[#8E6514] hover:text-[#E2C275] light:text-[#9A7422] font-medium flex items-center gap-1 pt-3 border-t border-white/10">
              <span>View license details</span>
              <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Card 2: Device Binding */}
          <div className="rounded-2xl motionsites-glass p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">Device Lock</span>
              <div className="w-8 h-8 rounded-lg bg-[#D4AF5A]/12 light:bg-[#9A7422]/10 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] light:text-[#8E6514]">
                <Laptop className="w-4 h-4" />
              </div>
            </div>
            <div className="my-3">
              <div className="text-2xl font-black text-white tracking-tight">
                1 PC Device
              </div>
              <div className="text-xs text-slate-400 mt-1 font-mono">
                {hasActiveLicense ? 'Bound to machine HWID' : 'Locks to PC on install'}
              </div>
            </div>
            <div className="text-xs text-slate-500 pt-3 border-t border-white/10">
              Motherboard &amp; CPU cryptographic guard
            </div>
          </div>

          {/* Card 3: SEB Compatibility */}
          <div className="rounded-2xl motionsites-glass p-5 flex flex-col justify-between group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">Safe Exam Browser</span>
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="my-3">
              <div className="text-2xl font-black text-white tracking-tight">
                SEB v3.10.2
              </div>
              <div className="text-xs text-slate-400 mt-1 font-mono">
                Stealth overlay &amp; hotkey triggers
              </div>
            </div>
            {hasActiveLicense ? (
              <Link to="/dashboard/install" className="text-xs text-purple-400 hover:text-purple-300 font-medium flex items-center gap-1 pt-3 border-t border-white/10">
                <span>View setup instructions</span>
                <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
              </Link>
            ) : (
              <div className="text-xs text-slate-500 pt-3 border-t border-white/10">
                Manual unlocks after activation
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Plan-Specific Tools Usage Card for Active Students */}
        {hasActiveLicense && licenseDetails?.packages && (
          <PackageToolsUsageCard
            packageCode={licenseDetails.packages.package_code}
            packageName={licenseDetails.packages.package_name}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    customers: 0,
    pending: 0,
    activeLicenses: 0,
    revenue: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [
          { count: custCount },
          { count: pendCount },
          { count: licCount },
          { data: payments }
        ] = await Promise.all([
          supabase.from('customers').select('*', { count: 'exact', head: true }),
          supabase.from('payments').select('*', { count: 'exact', head: true }).eq('status', 'PENDING'),
          supabase.from('licenses').select('*', { count: 'exact', head: true }).eq('status', 'ACTIVE'),
          supabase.from('payments').select('amount').eq('status', 'APPROVED')
        ]);
        
        const rev = (payments || []).reduce((acc, p) => acc + (p.amount || 0), 0);
        
        setStats({
          customers: custCount || 0,
          pending: pendCount || 0,
          activeLicenses: licCount || 0,
          revenue: rev
        });
      } catch (err) {
        console.error("Error fetching stats", err);
      }
      setLoading(false);
    };
    fetchStats();
  }, []);

  return (
    <DashboardLayout title="Administrator Fleet Command" isAdmin={true}>
      <div className="space-y-6 max-w-7xl mx-auto pb-12 ms-animate-in">
        {/* Obsidian & Mint Executive Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-[#16241E] light:bg-white border border-[#EAE6D8]/10 light:border-slate-200 p-6 sm:p-8 cinema-corner-mark">
          <div className="absolute top-0 right-0 w-96 h-full bg-[radial-gradient(circle_at_top_right,rgba(212,175,90,0.14),transparent_68%)] pointer-events-none" />
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5 relative z-10">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold tracking-[0.15em] uppercase bg-[#D4AF5A]/15 text-[#D4AF5A] light:text-[#9A7422] border border-[#D4AF5A]/40 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#D4AF5A] animate-ping" />
                  DIRECTOR&apos;S COMMAND DECK
                </span>
                <span className="text-[#879688]">•</span>
                <span className="text-xs text-[#B5BCAD] light:text-slate-600 font-mono">PLATFORM v2.0 ARMED</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#EAE6D8] light:text-[#12211B]">
                Fleet <span className="text-[#D4AF5A] light:text-[#9A7422]">Overview &amp; Telemetry</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#B5BCAD] light:text-slate-600 max-w-2xl leading-relaxed">
                Global management of candidate node bindings, cryptographic license issuance, manual UPI settlements, and zero-day remote wipes.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link 
                to="/admin/licenses" 
                className="px-6 py-3.5 bg-[#D4AF5A] hover:bg-[#E2C275] text-[#111111] rounded-xl text-xs sm:text-sm font-mono uppercase tracking-wider font-extrabold shadow-[0_6px_22px_rgba(212,175,90,0.3)] transition-all whitespace-nowrap cursor-pointer active:scale-95"
              >
                + Issue License Key
              </Link>
              <Link 
                to="/admin/settings" 
                className="px-5 py-3.5 bg-[#1E3028] hover:bg-[#24382F] text-[#EAE6D8] light:bg-slate-100 light:hover:bg-slate-200 light:text-[#12211B] rounded-xl text-xs sm:text-sm font-mono uppercase tracking-wider font-semibold transition-all whitespace-nowrap border border-[#EAE6D8]/15 light:border-slate-300"
              >
                Settings
              </Link>
            </div>
          </div>
        </div>

        {/* 4 Obsidian & Mint KPI Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: Registered Customers */}
          <div className="bg-[#16241E] light:bg-white rounded-2xl p-5 border border-[#EAE6D8]/10 light:border-slate-200 hover:border-[#D4AF5A]/50 transition-all flex flex-col justify-between cinema-corner-mark">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#B5BCAD] light:text-slate-600 font-bold uppercase tracking-wider">Registered Candidates</span>
              <div className="w-8 h-8 rounded-lg bg-[#1E3028] light:bg-[#F5EDD4] border border-[#EAE6D8]/10 light:border-[#D4AF5A]/40 flex items-center justify-center text-[#D4AF5A] light:text-[#9A7422]">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="my-3">
              <div className="text-3xl font-black tracking-tight text-[#EAE6D8] light:text-[#12211B] tabular-nums">{loading ? '...' : stats.customers}</div>
              <div className="text-xs text-[#879688] light:text-slate-500 font-mono mt-1">Verified Node Accounts</div>
            </div>
            <Link to="/admin/customers" className="text-xs text-[#B5BCAD] hover:text-[#D4AF5A] light:text-slate-600 light:hover:text-[#9A7422] flex items-center gap-1.5 font-mono uppercase tracking-wider transition-colors pt-2.5 border-t border-[#EAE6D8]/10 light:border-slate-200">
              <span>Candidate Directory</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 2: Pending Payments */}
          <div className="bg-[#16241E] light:bg-white rounded-2xl p-5 border border-[#EAE6D8]/10 light:border-slate-200 hover:border-[#D4AF5A]/50 transition-all flex flex-col justify-between cinema-corner-mark">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#B5BCAD] light:text-slate-600 font-bold uppercase tracking-wider">Pending UPI Slips</span>
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <CreditCard className="w-4 h-4" />
              </div>
            </div>
            <div className="my-3">
              <div className="text-3xl font-black tracking-tight text-amber-400 tabular-nums">{loading ? '...' : stats.pending}</div>
              <div className="text-xs text-[#879688] light:text-slate-500 font-mono mt-1">
                {stats.pending > 0 ? 'Requires manual clearance' : 'All transactions cleared'}
              </div>
            </div>
            <Link to="/admin/payments" className="text-xs text-[#B5BCAD] hover:text-[#D4AF5A] light:text-slate-600 light:hover:text-[#9A7422] flex items-center gap-1.5 font-mono uppercase tracking-wider transition-colors pt-2.5 border-t border-[#EAE6D8]/10 light:border-slate-200">
              <span>Review UPI Queue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 3: Active Licenses */}
          <div className="bg-[#16241E] light:bg-white rounded-2xl p-5 border border-[#EAE6D8]/10 light:border-slate-200 hover:border-[#D4AF5A]/50 transition-all flex flex-col justify-between cinema-corner-mark">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#B5BCAD] light:text-slate-600 font-bold uppercase tracking-wider">Active Licenses</span>
              <div className="w-8 h-8 rounded-lg bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] light:text-[#9A7422]">
                <Key className="w-4 h-4" />
              </div>
            </div>
            <div className="my-3">
              <div className="text-3xl font-black tracking-tight text-[#D4AF5A] light:text-[#9A7422] tabular-nums">{loading ? '...' : stats.activeLicenses}</div>
              <div className="text-xs text-[#879688] light:text-slate-500 font-mono mt-1">Live running deployments</div>
            </div>
            <Link to="/admin/licenses" className="text-xs text-[#B5BCAD] hover:text-[#D4AF5A] light:text-slate-600 light:hover:text-[#9A7422] flex items-center gap-1.5 font-mono uppercase tracking-wider transition-colors pt-2.5 border-t border-[#EAE6D8]/10 light:border-slate-200">
              <span>Inspect Global Fleet</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 4: Platform Revenue */}
          <div className="bg-[#16241E] light:bg-white rounded-2xl p-5 border border-[#EAE6D8]/10 light:border-slate-200 hover:border-[#D4AF5A]/50 transition-all flex flex-col justify-between cinema-corner-mark">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#B5BCAD] light:text-slate-600 font-bold uppercase tracking-wider">Settled Revenue</span>
              <div className="w-8 h-8 rounded-lg bg-[#D4AF5A]/15 border border-[#D4AF5A]/30 flex items-center justify-center text-[#D4AF5A] light:text-[#9A7422]">
                <Zap className="w-4 h-4" />
              </div>
            </div>
            <div className="my-3">
              <div className="text-3xl font-black tracking-tight text-[#EAE6D8] light:text-[#12211B] tabular-nums">
                {loading ? '...' : `₹${stats.revenue.toLocaleString('en-IN')}`}
              </div>
              <div className="text-xs text-[#879688] light:text-slate-500 font-mono mt-1">Cleared UPI Settlements</div>
            </div>
            <Link to="/admin/payments" className="text-xs text-[#B5BCAD] hover:text-[#D4AF5A] light:text-slate-600 light:hover:text-[#9A7422] flex items-center gap-1.5 font-mono uppercase tracking-wider transition-colors pt-2.5 border-t border-[#EAE6D8]/10 light:border-slate-200">
              <span>Settlement Audit</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Action Decks & Infrastructure Radar */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Deck 1: Core Operations */}
          <div className="bg-[#16241E] light:bg-white rounded-2xl p-6 sm:p-7 border border-[#EAE6D8]/10 light:border-slate-200 space-y-4 cinema-corner-mark">
            <div className="flex items-center justify-between pb-4 border-b border-[#EAE6D8]/10 light:border-slate-200">
              <h3 className="text-lg font-mono font-bold uppercase tracking-wider text-[#EAE6D8] light:text-[#12211B] flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#D4AF5A] light:text-[#9A7422]" /> Operational Hub
              </h3>
              <span className="text-xs text-[#879688] font-mono uppercase tracking-widest">TACTICAL</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link 
                to="/admin/payments" 
                className="p-4 bg-[#1E3028] light:bg-slate-50 rounded-xl border border-[#EAE6D8]/10 light:border-slate-200 hover:border-[#D4AF5A]/60 transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <CreditCard className="w-5 h-5 text-[#D4AF5A] light:text-[#9A7422] group-hover:scale-110 transition-transform" />
                  {stats.pending > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 light:text-amber-700 border border-amber-500/40 animate-pulse font-mono">
                      {stats.pending} PENDING
                    </span>
                  )}
                </div>
                <div className="font-mono uppercase tracking-wider font-bold text-[#EAE6D8] light:text-[#12211B] text-sm mb-0.5">Review Payments</div>
                <div className="text-[11px] text-[#B5BCAD] light:text-slate-600">Approve or reject incoming manual UPI slips</div>
              </Link>

              <Link 
                to="/admin/licenses" 
                className="p-4 bg-[#1E3028] light:bg-slate-50 rounded-xl border border-[#EAE6D8]/10 light:border-slate-200 hover:border-[#D4AF5A]/60 transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <Key className="w-5 h-5 text-[#D4AF5A] light:text-[#9A7422] group-hover:scale-110 transition-transform" />
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D4AF5A]/15 text-[#D4AF5A] light:text-[#9A7422] border border-[#D4AF5A]/30 font-mono">
                    LIVE
                  </span>
                </div>
                <div className="font-mono uppercase tracking-wider font-bold text-[#EAE6D8] light:text-[#12211B] text-sm mb-0.5">Fleet Licenses</div>
                <div className="text-[11px] text-[#B5BCAD] light:text-slate-600">Issue keys &amp; execute remote host wipes</div>
              </Link>

              <Link 
                to="/admin/packages" 
                className="p-4 bg-[#1E3028] light:bg-slate-50 rounded-xl border border-[#EAE6D8]/10 light:border-slate-200 hover:border-[#D4AF5A]/60 transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <Package className="w-5 h-5 text-[#D4AF5A] light:text-[#9A7422] group-hover:scale-110 transition-transform" />
                </div>
                <div className="font-mono uppercase tracking-wider font-bold text-[#EAE6D8] light:text-[#12211B] text-sm mb-0.5">Software Bundles</div>
                <div className="text-[11px] text-[#B5BCAD] light:text-slate-600">Configure pricing &amp; exam pass tiers</div>
              </Link>

              <Link 
                to="/admin/customers" 
                className="p-4 bg-[#1E3028] light:bg-slate-50 rounded-xl border border-[#EAE6D8]/10 light:border-slate-200 hover:border-[#D4AF5A]/60 transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <Users className="w-5 h-5 text-[#D4AF5A] light:text-[#9A7422] group-hover:scale-110 transition-transform" />
                </div>
                <div className="font-mono uppercase tracking-wider font-bold text-[#EAE6D8] light:text-[#12211B] text-sm mb-0.5">Candidate Directory</div>
                <div className="text-[11px] text-[#B5BCAD] light:text-slate-600">Inspect device fingerprints &amp; node records</div>
              </Link>
            </div>
          </div>

          {/* Deck 2: Infrastructure & Sentinel Radar */}
          <div className="bg-[#16241E] light:bg-white rounded-2xl p-6 sm:p-7 border border-[#EAE6D8]/10 light:border-slate-200 flex flex-col justify-between space-y-4 cinema-corner-mark">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#EAE6D8]/10 light:border-slate-200">
                <h3 className="text-lg font-mono font-bold uppercase tracking-wider text-[#EAE6D8] light:text-[#12211B] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#D4AF5A] light:text-[#9A7422]" /> Telemetry Radar
                </h3>
                <span className="text-[10px] font-mono text-[#111111] bg-[#D4AF5A] px-2.5 py-0.5 rounded-full font-bold">
                  HEALTH OK
                </span>
              </div>

              <div className="divide-y divide-[#EAE6D8]/10 light:divide-slate-200 text-xs">
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[#B5BCAD] light:text-slate-600">Database Engine (PostgreSQL)</span>
                  <span className="px-2 py-0.5 bg-[#1E3028] light:bg-slate-100 text-[#EAE6D8] light:text-[#12211B] border border-[#EAE6D8]/15 light:border-slate-200 rounded-lg font-mono font-semibold">
                    Sub-50ms Nominal
                  </span>
                </div>

                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[#B5BCAD] light:text-slate-600">Serverless Edge Functions</span>
                  <span className="px-2 py-0.5 bg-[#1E3028] light:bg-slate-100 text-[#EAE6D8] light:text-[#12211B] border border-[#EAE6D8]/15 light:border-slate-200 rounded-lg font-mono font-semibold">
                    Deployed &amp; Active
                  </span>
                </div>

                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[#B5BCAD] light:text-slate-600">Auto-Wipe &amp; Sentinel Protocol</span>
                  <span className="px-2 py-0.5 bg-[#D4AF5A]/15 text-[#D4AF5A] light:text-[#9A7422] border border-[#D4AF5A]/35 rounded-lg font-mono font-bold">
                    Armed (Zero-Day Wipe)
                  </span>
                </div>

                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[#B5BCAD] light:text-slate-600">License Cryptographic Vault</span>
                  <span className="px-2 py-0.5 bg-[#1E3028] light:bg-slate-100 text-[#EAE6D8] light:text-[#12211B] border border-[#EAE6D8]/15 light:border-slate-200 rounded-lg font-mono font-semibold">
                    SHA-256 / AES-GCM
                  </span>
                </div>

                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[#B5BCAD] light:text-slate-600">Payment Reconciliation (UPI)</span>
                  <span className="px-2 py-0.5 bg-[#1E3028] light:bg-slate-100 text-[#EAE6D8] light:text-[#12211B] border border-[#EAE6D8]/15 light:border-slate-200 rounded-lg font-mono font-semibold">
                    Manual UTR Approval
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#EAE6D8]/10 light:border-slate-200 flex items-center justify-between text-[11px] text-[#879688] font-mono">
              <span>PhantomLead DRM Engine v2.0</span>
              <span className="text-[#D4AF5A] light:text-[#9A7422] font-bold">All Systems Armed</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

function App() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [onboarded, setOnboarded] = useState(false);

  const checkUserAccess = async (user: any, shouldGreet = false) => {
    const userId = user?.id;
    if (!userId) {
      setIsAdmin(false);
      setIsBlocked(false);
      setLoading(false);
      return;
    }

    const { data } = await supabase.from('profiles').select('role').eq('id', userId).single();
    let isUserAdmin = data?.role === 'admin' || data?.role === 'co_admin';

    // Also check co_admins registry in admin_settings by user ID or email
    if (!isUserAdmin) {
      try {
        const { data: coSetting } = await supabase
          .from('admin_settings')
          .select('value')
          .eq('key', 'co_admins')
          .single();
        if (coSetting && Array.isArray(coSetting.value)) {
          const userEmail = user?.email?.toLowerCase();
          const isCoAdmin = coSetting.value.some((c: any) => 
            (c.id && c.id === userId) || (c.email && c.email.toLowerCase() === userEmail)
          );
          if (isCoAdmin) {
            isUserAdmin = true;
          }
        }
      } catch (err) {
        console.warn('Error verifying co_admin registry:', err);
      }
    }

    let blocked = false;
    if (!isUserAdmin) {
      try {
        const { data: custByUid } = await supabase
          .from('customers')
          .select('status')
          .eq('user_id', userId)
          .maybeSingle();

        if (custByUid?.status === 'BLOCKED') {
          blocked = true;
        } else if (!custByUid && user?.email) {
          const { data: custByEmail } = await supabase
            .from('customers')
            .select('status')
            .eq('email', user.email)
            .maybeSingle();
          if (custByEmail?.status === 'BLOCKED') {
            blocked = true;
          }
        }
      } catch (err) {
        console.warn('Error checking customer block status:', err);
      }
    }

    setIsAdmin(isUserAdmin);
    setIsBlocked(blocked);
    setLoading(false);

    if (shouldGreet && !blocked) {
      dispatchGreetingEmail(user);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      checkUserAccess(session?.user, Boolean(session?.user));
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      // Only dispatch greeting on SIGNED_IN event for brand-new users, never on TOKEN_REFRESHED or tab focus
      checkUserAccess(session?.user, event === 'SIGNED_IN' && Boolean(session?.user));
    });

    return () => subscription.unsubscribe();
  }, []);

  // Re-check blocked status if tab regains focus or every 15s while customer session is active
  useEffect(() => {
    if (!session?.user || isAdmin) return;
    const refreshStatus = () => {
      checkUserAccess(session.user, false);
    };
    const interval = setInterval(refreshStatus, 15000);
    window.addEventListener('focus', refreshStatus);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', refreshStatus);
    };
  }, [session?.user?.id, isAdmin]);

  if (loading) return (
    <div className="min-h-screen bg-[#0C1612] light:bg-[#F6F4EC] flex items-center justify-center">
      <div className="animate-spin w-10 h-10 border-4 border-[#D4AF5A] border-t-transparent rounded-full shadow-[0_0_20px_rgba(212,175,90,0.35)]" />
    </div>
  );

  // Blocked users ONLY ever see the dedicated BlockedPage across all routes
  if (session && isBlocked) {
    return (
      <ThemeProvider>
        <Router>
          <Routes>
            <Route path="*" element={<BlockedPage email={session.user?.email} />} />
          </Routes>
        </Router>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <Router>
        <PageTransitionLoader />

        {session && !isAdmin && !isBlocked && !onboarded && <OnboardingModal session={session} onComplete={() => setOnboarded(true)} />}

        <div className="min-h-screen bg-[#0C1612] light:bg-[#F6F4EC] text-[#EAE6D8] light:text-[#12211B] font-sans relative overflow-x-hidden transition-colors duration-200">
          <AnimatedGlow />
          <MatrixBackground />

          <Routes>
            <Route path="/login" element={session ? (isAdmin ? <Navigate to="/admin" /> : <Navigate to="/dashboard" />) : <Login />} />
            <Route path="/admin/login" element={session ? (isAdmin ? <Navigate to="/admin" /> : <Navigate to="/dashboard" />) : <Login />} />
            <Route path="/signup" element={<Navigate to="/login" replace />} />
            <Route path="/blocked" element={session && isBlocked ? <BlockedPage email={session.user?.email} /> : <Navigate to="/login" replace />} />
            <Route path="/dashboard" element={session ? <CustomerDashboard isActualAdmin={isAdmin} /> : <Navigate to="/login" />} />
            <Route path="/dashboard/licenses" element={session ? <DashboardLayout title="My Licenses" isAdmin={false} isActualAdmin={isAdmin}><CustomerLicenses /></DashboardLayout> : <Navigate to="/login" />} />
            <Route path="/dashboard/packages" element={session ? <DashboardLayout title="Buy Packages" isAdmin={false} isActualAdmin={isAdmin}><CustomerPackages /></DashboardLayout> : <Navigate to="/login" />} />
            <Route path="/dashboard/reviews" element={session ? <DashboardLayout title="Student Reviews & Ratings" isAdmin={false} isActualAdmin={isAdmin}><CustomerReviews /></DashboardLayout> : <Navigate to="/login" />} />
            <Route path="/dashboard/install" element={session ? <DashboardLayout title="Installation Guide" isAdmin={false} isActualAdmin={isAdmin}><CustomerInstallation /></DashboardLayout> : <Navigate to="/login" />} />

            <Route path="/admin" element={session ? (isAdmin ? <AdminDashboard /> : <Navigate to="/dashboard" />) : <Navigate to="/login" />} />
            <Route path="/admin/licenses" element={session ? (isAdmin ? <DashboardLayout title="All Licenses" isAdmin={true}><AdminLicenses /></DashboardLayout> : <Navigate to="/dashboard" />) : <Navigate to="/login" />} />
            <Route path="/admin/packages" element={session ? (isAdmin ? <DashboardLayout title="All Packages" isAdmin={true}><AdminPackages /></DashboardLayout> : <Navigate to="/dashboard" />) : <Navigate to="/login" />} />
            <Route path="/admin/payments" element={session ? (isAdmin ? <DashboardLayout title="Payments" isAdmin={true}><AdminPayments /></DashboardLayout> : <Navigate to="/dashboard" />) : <Navigate to="/login" />} />
            <Route path="/admin/customers" element={session ? (isAdmin ? <DashboardLayout title="Customers" isAdmin={true}><AdminCustomers /></DashboardLayout> : <Navigate to="/dashboard" />) : <Navigate to="/login" />} />
            <Route path="/admin/devices" element={session ? (isAdmin ? <DashboardLayout title="Hardware Telemetry Radar" isAdmin={true}><AdminDevices /></DashboardLayout> : <Navigate to="/dashboard" />) : <Navigate to="/login" />} />
            <Route path="/admin/wipe-folders" element={session ? (isAdmin ? <DashboardLayout title="Delete User Folders" isAdmin={true}><AdminWipeFolders /></DashboardLayout> : <Navigate to="/dashboard" />) : <Navigate to="/login" />} />
            <Route path="/admin/settings" element={session ? (isAdmin ? <DashboardLayout title="Settings" isAdmin={true}><AdminSettings /></DashboardLayout> : <Navigate to="/dashboard" />) : <Navigate to="/login" />} />
            <Route path="/admin/reviews" element={session ? (isAdmin ? <DashboardLayout title="Reviews Moderation" isAdmin={true}><CustomerReviews isAdminView={true} /></DashboardLayout> : <Navigate to="/dashboard" />) : <Navigate to="/login" />} />
            <Route path="/" element={<Navigate to={session ? (isAdmin ? "/admin" : "/dashboard") : "/login"} />} />
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
