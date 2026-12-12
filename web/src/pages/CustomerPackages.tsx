import { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';
import { FeedbackModal } from '../components/FeedbackModal';
import {
  COMMON_DEPARTMENTS,
  cleanIndianPhoneNumber,
  isValidIndianPhoneNumber,
  validateRealHumanName,
  validateDepartment,
} from '../utils/profileValidation';
import { 
  CreditCard, 
  CheckCircle2,
  Clock,
  Sparkles, 
  Check, 
  AlertCircle, 
  ArrowRight, 
  ArrowLeft, 
  Copy, 
  User, 
  Phone, 
  School, 
  GraduationCap,
  Building2,
  Package, 
  ChevronRight,
  ShieldCheck,
  Lock
} from 'lucide-react';

export { cleanIndianPhoneNumber, isValidIndianPhoneNumber };

const packageGuides: Record<string, { purpose: string; badge: string; includes: string[]; highlight?: boolean }> = {
  FULL_ACCESS: {
    purpose: 'Complete all-in-one assistant bundle with all 7 automated tools for MCQs, visual reasoning, skill assessments, viva, and programming.',
    badge: 'Most Popular • Full Auto Suite',
    includes: ['LMS MCQ Helper', 'LMS Reasoning MCQ Helper', 'LMS Skill Assess Helper', 'Viva Paragraph Explainer', 'Java Coding Helper', 'Python 3 Coding Helper', 'C Coding Helper'],
    highlight: true
  },
  FULL_ACCESS_MANUAL: {
    purpose: 'Zero-touch stealth edition: Displays verified MCQ answers & derivations for you to select manually, plus viva, coding & skill assessment assistants.',
    badge: 'Stealth • Manual Selection Edition',
    includes: ['LMS MCQ Helper (Manual Selection)', 'LMS Skill Assess Helper', 'Viva Paragraph Explainer', 'Java Coding Helper', 'Python 3 Coding Helper', 'C Coding Helper'],
    highlight: true
  },
  JAVA_QA: {
    purpose: 'Specialized bundle combining Java programming, oral viva answers, LMS multiple-choice helpers, and multi-question skill assessments.',
    badge: 'Recommended for Java & Aptitude',
    includes: ['Java Coding Helper', 'Viva Paragraph Explainer', 'LMS MCQ Helper', 'LMS Skill Assess Helper'],
    highlight: false
  },
  QA_PLACEMENT: {
    purpose: 'Engineered specifically for automated LMS multiple-choice questions, visual reasoning, and campus aptitude rounds.',
    badge: 'Aptitude & MCQ Rounds',
    includes: ['LMS MCQ Helper', 'LMS Reasoning MCQ Helper'],
    highlight: false
  },
  PYTHON_C: {
    purpose: 'Focused coding assistants for Python 3 and C programming courses, lab tests, and debugging assistance.',
    badge: 'Developer Duo',
    includes: ['Python 3 Coding Helper', 'C Coding Helper'],
    highlight: false
  },
  JAVA_VIVA: {
    purpose: 'Tailored for core Java laboratory exams, code writing, and automated technical viva voce paragraph explanations.',
    badge: 'Java Lab & Viva Prep',
    includes: ['Java Coding Helper', 'Viva Paragraph Explainer'],
    highlight: false
  }
};

const installationSteps = [
  'Once payment is verified, your license key appears instantly in your dashboard.',
  'Download your edition-matched SecureInstaller.exe directly from the Licenses tab.',
  'Run the installer, paste your license key and Gemini API key, and complete setup in under 60 seconds.'
];

export const calculateDurationPrice = (
  basePrice: number, 
  months: number | null, 
  packageCode?: string,
  customPricingMap?: Record<string, Record<string, number>>
): number => {
  // Check if admin has set custom pricing in admin_settings
  if (customPricingMap && packageCode && customPricingMap[packageCode]) {
    const pkgRates = customPricingMap[packageCode];
    if (months === null && pkgRates['lifetime'] !== undefined) {
      return Number(pkgRates['lifetime']);
    }
    if (months !== null && pkgRates[String(months)] !== undefined) {
      return Number(pkgRates[String(months)]);
    }
  }

  // Fallback defaults
  if (months === null) {
    return 5000;
  }
  
  const bp = Number(basePrice) || 2000;
  if (months <= 1) {
    if (bp > 0) return bp;
    if (packageCode === 'FULL_ACCESS' || packageCode === 'JAVA_QA') return 2000;
    return 1500;
  }
  
  if (months === 2) {
    if (packageCode === 'JAVA_QA') return 2800;
    if (packageCode === 'FULL_ACCESS') return 2500;
    return Math.round(bp * 1.35 / 50) * 50;
  }
  
  if (months >= 3) {
    if (packageCode === 'JAVA_QA') return 3500;
    if (packageCode === 'FULL_ACCESS') return 3000;
    return Math.round(bp * 1.7 / 50) * 50;
  }

  return bp;
};

export const getDiscountLabel = (months: number | null, packageCode?: string): string | null => {
  if (months === null) return 'Best Value • Permanent Access';
  if (months === 1) return 'Starter Plan • 30 Days';
  if (months === 2) {
    if (packageCode === 'JAVA_QA') return 'Save ₹1,200 • Popular Choice';
    if (packageCode === 'FULL_ACCESS') return 'Save ₹1,500 • High Value';
    return 'Save ₹1,000 • 60 Days';
  }
  if (months === 3) {
    if (packageCode === 'JAVA_QA') return 'Semester Pass • Save ₹2,500';
    if (packageCode === 'FULL_ACCESS') return 'Semester Pass • Save ₹3,000';
    return 'Semester Pass • Save ₹2,000';
  }
  return null;
};

export const CustomerPackages = () => {
  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [packageDurations, setPackageDurations] = useState<Record<string, number | null>>({});

  const [step, setStep] = useState(1);
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [selectedDuration, setSelectedDuration] = useState<number | null>(1);
  const [selectedPrice, setSelectedPrice] = useState<number>(0);
  const [selectedLabel, setSelectedLabel] = useState<string>('1 Month');

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    confirmPhone: '',
    collegeName: '',
    department: '',
    customDepartment: '',
    academicYear: '',
    upiId: ''
  });

  const [phoneTouched, setPhoneTouched] = useState(false);
  const [confirmPhoneTouched, setConfirmPhoneTouched] = useState(false);
  const [nameTouched, setNameTouched] = useState(false);
  const [phoneOwnershipConfirmed, setPhoneOwnershipConfirmed] = useState(false);
  const [detailsError, setDetailsError] = useState('');
  const [verifyingDetails, setVerifyingDetails] = useState(false);
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [merchantUpiId, setMerchantUpiId] = useState('phantomlead@upi');
  const [merchantUpiName, setMerchantUpiName] = useState('Phantom Lead');
  const [customPricingMap, setCustomPricingMap] = useState<Record<string, Record<string, number>>>({});
  const [showPurchaseFeedback, setShowPurchaseFeedback] = useState<boolean>(false);
  const [lastPurchasedPackage, setLastPurchasedPackage] = useState<string>('');
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [currentUserEmail, setCurrentUserEmail] = useState<string>('');

  const phoneStatus = isValidIndianPhoneNumber(formData.phone);
  const nameStatus = validateRealHumanName(formData.fullName);
  const resolvedDepartment =
    formData.department === 'Other'
      ? formData.customDepartment.trim()
      : formData.department.trim();
  const phonesMatch =
    cleanIndianPhoneNumber(formData.phone).length === 10 &&
    cleanIndianPhoneNumber(formData.phone) === cleanIndianPhoneNumber(formData.confirmPhone);

  useEffect(() => {
    fetchPackages();
    fetchCustomerProfile();
    fetchMerchantSettings();
  }, []);

  const fetchMerchantSettings = async () => {
    try {
      const { data } = await supabase
        .from('admin_settings')
        .select('key, value')
        .in('key', ['merchant_upi_id', 'merchant_upi_name', 'custom_package_pricing']);
      
      if (data) {
        data.forEach(item => {
          if (item.key === 'merchant_upi_id' && item.value) {
            setMerchantUpiId(String(item.value).trim());
          }
          if (item.key === 'merchant_upi_name' && item.value) {
            setMerchantUpiName(String(item.value).trim());
          }
          if (item.key === 'custom_package_pricing' && item.value && typeof item.value === 'object') {
            setCustomPricingMap(item.value);
          }
        });
      }
    } catch (e) {
      console.warn('Could not load merchant settings:', e);
    }
  };

  const fetchPackages = async () => {
    const { data } = await supabase.from('packages').select('*').order('price', { ascending: true });
    if (data) {
      setPackages(data);
      const initialDurations: Record<string, number | null> = {};
      data.forEach(pkg => {
        initialDurations[pkg.id] = 1;
      });
      setPackageDurations(initialDurations);
    }
    setLoading(false);
  };

  const fetchCustomerProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      setCurrentUserId(user.id);
      setCurrentUserEmail(user.email || '');
      const { data: customer } = await supabase
        .from('customers')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (customer) {
        const cleanedSavedPhone = cleanIndianPhoneNumber(customer.phone || '');
        const savedDept = (customer.department || '').trim();
        const isKnownDept = (COMMON_DEPARTMENTS as readonly string[]).includes(savedDept) && savedDept !== 'Other';

        setFormData(prev => ({
          ...prev,
          fullName: customer.full_name || '',
          phone: cleanedSavedPhone,
          confirmPhone: cleanedSavedPhone,
          collegeName: customer.college_name || '',
          department: savedDept ? (isKnownDept ? savedDept : 'Other') : '',
          customDepartment: savedDept && !isKnownDept ? savedDept : '',
          academicYear: customer.academic_year || ''
        }));
      }
    }
  };

  const getDurationLabel = (months: number | null): string => {
    if (months === null) return 'Lifetime Access';
    if (months === 1) return '1 Month Access';
    return `${months} Months Access`;
  };

  const handleBuyClick = (pkg: any) => {
    const duration = packageDurations[pkg.id] !== undefined ? packageDurations[pkg.id] : 1;
    const price = calculateDurationPrice(pkg.price, duration, pkg.package_code, customPricingMap);
    const label = getDurationLabel(duration);

    setSelectedPackage(pkg);
    setSelectedDuration(duration);
    setSelectedPrice(price);
    setSelectedLabel(label);
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDetailsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDetailsError('');
    setNameTouched(true);
    setPhoneTouched(true);
    setConfirmPhoneTouched(true);

    const nameValidation = validateRealHumanName(formData.fullName);
    if (!nameValidation.isValid) {
      setDetailsError(nameValidation.error || 'Please enter your genuine full name.');
      return;
    }

    const validation = isValidIndianPhoneNumber(formData.phone);
    if (!validation.isValid) {
      setDetailsError(`Invalid Mobile Number: ${validation.error}`);
      return;
    }

    const cleanPhone = cleanIndianPhoneNumber(formData.phone);
    const cleanConfirmPhone = cleanIndianPhoneNumber(formData.confirmPhone);
    if (cleanPhone !== cleanConfirmPhone) {
      setDetailsError('Mobile numbers do not match. Please re-enter the same 10-digit number.');
      return;
    }

    if (!phoneOwnershipConfirmed) {
      setDetailsError('Please confirm that this 10-digit mobile number belongs to you.');
      return;
    }

    const trimmedCollege = formData.collegeName.trim();
    if (trimmedCollege.length < 3) {
      setDetailsError('Please enter your complete college or university name.');
      return;
    }

    const deptValidation = validateDepartment(resolvedDepartment);
    if (!deptValidation.isValid) {
      setDetailsError(deptValidation.error || 'Please select or enter your department.');
      return;
    }

    if (!formData.academicYear.trim()) {
      setDetailsError('Please enter your academic year.');
      return;
    }

    setVerifyingDetails(true);
    try {
      // Server-side verification: blocks dummy patterns & duplicate phone across other accounts, updates phone_verified
      const { data: verifyData, error: verifyErr } = await supabase.functions.invoke('verify-phone-number', {
        body: { phone: cleanPhone }
      });

      if (verifyErr) {
        let serverMsg = verifyErr.message || 'Could not verify mobile number.';
        try {
          const ctx = await (verifyErr as any).context?.json?.();
          if (ctx?.error) serverMsg = ctx.error;
        } catch {}
        setDetailsError(serverMsg);
        return;
      }

      if (verifyData && verifyData.valid === false) {
        setDetailsError(verifyData.error || 'Mobile number verification failed.');
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const cleanName = formData.fullName.trim().replace(/\s+/g, ' ');
      const nowIso = new Date().toISOString();

      const { data: existingCustomer } = await supabase
        .from('customers')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (existingCustomer) {
        const { error: updateErr } = await supabase.from('customers').update({
          full_name: cleanName,
          phone: cleanPhone,
          college_name: trimmedCollege,
          department: resolvedDepartment,
          academic_year: formData.academicYear.trim(),
          phone_verified: true,
          phone_verified_at: nowIso,
          updated_at: nowIso
        }).eq('id', existingCustomer.id);
        if (updateErr) throw updateErr;
      } else {
        const { error: insertErr } = await supabase.from('customers').insert({
          user_id: user.id,
          email: user.email,
          full_name: cleanName,
          phone: cleanPhone,
          college_name: trimmedCollege,
          department: resolvedDepartment,
          academic_year: formData.academicYear.trim(),
          phone_verified: true,
          phone_verified_at: nowIso
        });
        if (insertErr) throw insertErr;
      }

      setFormData(prev => ({ ...prev, fullName: cleanName, phone: cleanPhone, confirmPhone: cleanPhone }));
      setStep(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setDetailsError(err?.message || 'Could not save verified student details.');
    } finally {
      setVerifyingDetails(false);
    }
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.upiId.trim()) {
      alert("Please enter your UPI Transaction / UTR Reference ID.");
      return;
    }

    setSubmittingPayment(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setSubmittingPayment(false);
      return;
    }

    const { data: customer } = await supabase.from('customers').select('id').eq('user_id', user.id).single();

    const { error } = await supabase.from('payments').insert({
      customer_id: customer?.id,
      package_id: selectedPackage.id,
      amount: selectedPrice,
      duration_months: selectedDuration,
      upi_transaction_id: formData.upiId.trim(),
      status: 'PENDING'
    });

    setSubmittingPayment(false);

    if (error) {
      alert("Error submitting payment: " + error.message);
    } else {
      // Dispatch Instant Real-Time Alert to Admin with UTR Slip & Customer details
      const apiUrl = typeof window !== 'undefined' && window.location.hostname !== 'localhost'
        ? '/api/send-invoice'
        : 'http://localhost:3001/api/send-invoice';

      fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isUtrSubmissionAlert: true,
          candidateEmail: user.email,
          candidateName: formData.fullName || user.email?.split('@')[0],
          customerPhone: formData.phone || '',
          department: resolvedDepartment || '',
          utrNumber: formData.upiId.trim(),
          packageNameSubmitted: selectedPackage.package_name,
          amountSubmitted: selectedPrice,
          timestamp: new Date().toISOString(),
        }),
      }).catch(err => console.warn('[Admin UTR notification notice]:', err));

      setLastPurchasedPackage(selectedPackage.package_name);
      setStep(1);
      setSelectedPackage(null);
      setFormData(prev => ({ ...prev, upiId: '' }));
      window.scrollTo({ top: 0, behavior: 'smooth' });

      // Trigger post-purchase Star Rating & Feedback box
      setTimeout(() => {
        setShowPurchaseFeedback(true);
      }, 500);
    }
  };

  const copyUpiId = () => {
    navigator.clipboard.writeText(merchantUpiId || 'phantomlead@upi');
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const getPackageIncludes = (pkg: any): string[] => {
    if (packageGuides[pkg.package_code]?.includes) {
      return packageGuides[pkg.package_code].includes;
    }
    if (pkg.description && pkg.description.includes(',')) {
      return pkg.description.split(',').map((s: string) => s.trim());
    }
    return [pkg.description || 'Full extension features'];
  };

  // UPI payment URI for QR code
  const upiPayUri = `upi://pay?pa=${encodeURIComponent(merchantUpiId || 'phantomlead@upi')}&pn=${encodeURIComponent(merchantUpiName || 'Phantom Lead')}&am=${selectedPrice}&cu=INR&tn=${encodeURIComponent(`License - ${selectedPackage?.package_code || 'Package'}`)}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=8&data=${encodeURIComponent(upiPayUri)}`;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-400 space-y-4">
        <div className="w-9 h-9 border-3 border-[#D4AF5A] border-t-transparent rounded-full animate-spin" />
        <p className="font-mono text-xs tracking-wider uppercase text-slate-400">Loading packages...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16 px-3 sm:px-6 ms-animate-in">
      {/* Header & Clean Stepper */}
      <div className="relative rounded-3xl motionsites-glass p-5 sm:p-7 border border-white/10 shadow-xl overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 text-[#E2C275] light:text-[#9A7422] text-[11px] font-mono font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF5A] animate-pulse" />
              <span>Official Student License Portal</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <Package className="w-5 h-5 text-[#D4AF5A] light:text-[#8E6514] shrink-0" />
              Exam Assistant Packages
            </h1>
            <p className="text-xs text-slate-300">
              Select your required tool bundle, duration, and complete verification for instant license issuance.
            </p>
          </div>

          {/* Minimalist 3-Step Progress Indicator */}
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs font-mono">
            {/* Step 1 */}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all ${
              step === 1 
                ? 'bg-[#D4AF5A]/20 border-[#D4AF5A]/50 text-[#E2C275] light:text-[#9A7422] font-bold shadow-sm' 
                : step > 1
                ? 'bg-white/5 border-white/10 text-slate-300'
                : 'bg-white/[0.02] border-white/5 text-slate-500'
            }`}>
              <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                step > 1 ? 'bg-[#D4AF5A] text-slate-950 font-bold' : step === 1 ? 'bg-[#D4AF5A] text-slate-950 font-bold' : 'bg-slate-800 text-slate-400'
              }`}>
                {step > 1 ? '✓' : '1'}
              </span>
              <span className="font-semibold text-xs">Plan</span>
            </div>

            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />

            {/* Step 2 */}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all ${
              step === 2 
                ? 'bg-[#D4AF5A]/20 border-[#D4AF5A]/50 text-[#E2C275] light:text-[#9A7422] font-bold shadow-sm' 
                : step > 2
                ? 'bg-white/5 border-white/10 text-slate-300'
                : 'bg-white/[0.02] border-white/5 text-slate-500'
            }`}>
              <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                step > 2 ? 'bg-[#D4AF5A] text-slate-950 font-bold' : step === 2 ? 'bg-[#D4AF5A] text-slate-950 font-bold' : 'bg-slate-800 text-slate-400'
              }`}>
                {step > 2 ? '✓' : '2'}
              </span>
              <span className="font-semibold text-xs">Profile</span>
            </div>

            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />

            {/* Step 3 */}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all ${
              step === 3 
                ? 'bg-[#D4AF5A]/20 border-[#D4AF5A]/50 text-[#E2C275] light:text-[#9A7422] font-bold shadow-sm' 
                : 'bg-white/[0.02] border-white/5 text-slate-500'
            }`}>
              <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                step === 3 ? 'bg-[#D4AF5A] text-slate-950 font-bold' : 'bg-slate-800 text-slate-400'
              }`}>
                3
              </span>
              <span className="font-semibold text-xs">Payment</span>
            </div>
          </div>
        </div>
      </div>

      {/* STEP 1: Package Grid */}
      {step === 1 && (
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Choose the Right Plan for Your Exams
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm">
              Licenses lock to your laptop on first activation. Choose 1 to 3 months for exam terms or get permanent lifetime access.
            </p>
          </div>
          
          {/* Balanced 2-Column Responsive Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {packages.map(pkg => {
              const currentDuration = packageDurations[pkg.id] !== undefined ? packageDurations[pkg.id] : 1;
              const calculatedPrice = calculateDurationPrice(pkg.price, currentDuration, pkg.package_code, customPricingMap);
              const discount = getDiscountLabel(currentDuration, pkg.package_code);
              const includesList = getPackageIncludes(pkg);
              const isFeatured = pkg.package_code === 'FULL_ACCESS';
              const guide = packageGuides[pkg.package_code] || {
                purpose: pkg.description || 'Full features',
                badge: 'Specialized Access',
                includes: includesList,
                highlight: false
              };

              return (
                <div 
                  key={pkg.id} 
                  className={`rounded-3xl flex flex-col justify-between transition-all duration-300 relative overflow-hidden motionsites-glass ${
                    isFeatured
                      ? 'border-2 border-[#D4AF5A]/70 shadow-[0_0_40px_rgba(212,175,90,0.18)]'
                      : 'border border-white/10 hover:border-white/20'
                  }`}
                >
                  {/* Top Badge Ribbon */}
                  {guide.badge && (
                    <div className={`py-2 px-4 text-center border-b ${
                      isFeatured 
                        ? 'bg-[#D4AF5A]/20 border-[#D4AF5A]/40 text-[#E2C275] light:text-[#9A7422] font-bold' 
                        : 'bg-black/40 border-white/5 text-slate-400'
                    }`}>
                      <span className="text-[11px] font-mono tracking-wider uppercase flex items-center justify-center gap-1.5">
                        {isFeatured && <Sparkles className="w-3.5 h-3.5 text-[#D4AF5A] light:text-[#8E6514] shrink-0" />}
                        {guide.badge}
                      </span>
                    </div>
                  )}

                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      {/* Package Name & Code */}
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <h3 className="text-xl font-bold text-white tracking-tight">
                            {pkg.package_name}
                          </h3>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-md border border-white/10 bg-slate-950/80 text-slate-300 font-medium shrink-0">
                            {pkg.package_code}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed min-h-[36px]">
                          {guide.purpose || pkg.description}
                        </p>
                      </div>

                      {/* Professional 4-Tab Duration Switcher */}
                      <div className="p-3 rounded-xl bg-slate-950/80 border border-white/10 space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-slate-300 font-medium flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-[#D4AF5A] light:text-[#8E6514]" /> Validity Term
                          </span>
                          <span className="text-slate-400 text-[10px]">
                            {currentDuration === null ? 'Permanent Key' : `${currentDuration} Month${currentDuration > 1 ? 's' : ''}`}
                          </span>
                        </div>

                        {/* Segmented Control Buttons */}
                        <div className="grid grid-cols-4 gap-1 p-1 bg-black/40 rounded-lg border border-white/5">
                          {[
                            { value: 1, label: '1 Mo', sub: 'Sprint' },
                            { value: 2, label: '2 Mos', sub: 'Popular' },
                            { value: 3, label: '3 Mos', sub: 'Semester' },
                            { value: null, label: 'Lifetime', sub: 'Forever' },
                          ].map(opt => {
                            const isSelected = currentDuration === opt.value;
                            return (
                              <button
                                key={opt.label}
                                type="button"
                                onClick={() => setPackageDurations({ ...packageDurations, [pkg.id]: opt.value })}
                                className={`py-2 px-1 rounded-md text-center transition-all cursor-pointer flex flex-col items-center justify-center ${
                                  isSelected 
                                    ? 'bg-[#D4AF5A] text-slate-950 font-bold shadow-md shadow-[#D4AF5A]/20' 
                                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                              >
                                <span className="text-xs font-bold leading-tight">{opt.label}</span>
                                <span className={`text-[9px] font-mono leading-tight mt-0.5 ${isSelected ? 'text-slate-900/80 font-medium' : 'text-slate-500'}`}>
                                  {opt.sub}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Price Display */}
                      <div className="p-4 rounded-xl bg-slate-950/80 border border-white/10 flex items-baseline justify-between">
                        <div>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-3xl font-extrabold text-white tracking-tight font-mono">
                              ₹{calculatedPrice.toLocaleString('en-IN')}
                            </span>
                            <span className="text-xs text-slate-400 font-mono">
                              / {currentDuration ? `${currentDuration} mo${currentDuration > 1 ? 's' : ''}` : 'lifetime'}
                            </span>
                          </div>
                          {discount && (
                            <span className="text-[11px] text-[#D4AF5A] light:text-[#8E6514] font-medium flex items-center gap-1 mt-1">
                              <Sparkles className="w-3 h-3 shrink-0" />
                              {discount}
                            </span>
                          )}
                        </div>

                        <div className="text-right">
                          <span className="text-[10px] font-mono px-2 py-1 rounded-md bg-slate-800 text-slate-300 border border-white/10 flex items-center gap-1">
                            <Lock className="w-3 h-3 text-[#D4AF5A] light:text-[#8E6514]" /> 1 Device Lock
                          </span>
                        </div>
                      </div>

                      {/* Included Assistants List */}
                      <div className="space-y-2 pt-1">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold block">
                          Included Assistants ({includesList.length})
                        </span>
                        <div className="space-y-1.5">
                          {includesList.map((item: string) => (
                            <div key={item} className="flex items-center text-xs text-slate-300 gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF5A] light:text-[#8E6514] shrink-0" />
                              <span className="font-medium">{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <button 
                      type="button"
                      onClick={() => handleBuyClick(pkg)} 
                      className={`w-full py-3 px-4 rounded-xl font-bold text-xs font-mono uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] ${
                        isFeatured
                          ? 'bg-[#D4AF5A] hover:bg-[#E2C275] text-[#111111] shadow-lg shadow-[#D4AF5A]/25'
                          : 'bg-white/10 hover:bg-white/15 text-white border border-white/10 hover:border-white/20'
                      }`}
                    >
                      <span>Choose {pkg.package_name}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 2: Student Details Form */}
      {step === 2 && (
        <div className="max-w-xl mx-auto rounded-2xl bg-slate-900/80 border border-white/10 p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">
          <div className="border-b border-white/10 pb-5 space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[#D4AF5A] light:text-[#8E6514] font-semibold">
              <User className="w-4 h-4" /> Step 2 • Student Verification
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Customer Details &amp; Registration
            </h2>
            <p className="text-xs text-slate-400">
              Provide your details so the system can verify payment and associate your hardware license key.
            </p>

            {/* Selected Package Summary Pill */}
            <div className="mt-4 p-4 rounded-xl bg-slate-950/80 border border-white/10 flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-400 block font-mono text-[11px]">Selected Plan:</span>
                <span className="font-bold text-white text-sm">{selectedPackage?.package_name} ({selectedLabel})</span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block font-mono text-[11px]">Total Payable:</span>
                <span className="text-[#D4AF5A] light:text-[#8E6514] font-bold text-lg font-mono">₹{selectedPrice.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleDetailsSubmit} className="space-y-4">
            {detailsError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-300 text-xs font-mono flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{detailsError}</span>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400" /> Full Name
                </label>
                {nameStatus.isValid ? (
                  <span className="text-[11px] text-[#D4AF5A] light:text-[#8E6514] font-mono flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Real Name Verified
                  </span>
                ) : nameTouched && (
                  <span className="text-[11px] text-rose-400 font-mono flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> Invalid name
                  </span>
                )}
              </div>
              <input 
                required 
                type="text" 
                value={formData.fullName} 
                onBlur={() => setNameTouched(true)}
                onChange={e => {
                  setNameTouched(true);
                  setFormData({...formData, fullName: e.target.value});
                }} 
                placeholder="e.g. Karthik Subramanian"
                className={`w-full px-4 py-2.5 bg-slate-950/80 border rounded-xl focus:outline-none focus:ring-2 text-white text-sm font-mono transition-all ${
                  nameTouched && !nameStatus.isValid
                    ? 'border-rose-500 focus:ring-rose-500/40 focus:border-rose-400'
                    : 'border-white/10 focus:ring-[#D4AF5A]/40 focus:border-[#D4AF5A]'
                }`}
              />
              {nameTouched && !nameStatus.isValid && nameStatus.error && (
                <span className="text-[11px] text-rose-400 font-mono mt-1 block">{nameStatus.error}</span>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> Mobile Number (10-Digit)
                </label>
                {phoneStatus.isValid ? (
                  <span className="text-[11px] text-[#D4AF5A] light:text-[#8E6514] font-mono flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Valid 10-Digit
                  </span>
                ) : phoneTouched && (
                  <span className="text-[11px] text-rose-400 font-mono flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {phoneStatus.error}
                  </span>
                )}
              </div>
              <div className={`relative flex rounded-xl overflow-hidden border transition-all ${
                phoneTouched && !phoneStatus.isValid 
                  ? 'border-rose-500' 
                  : 'border-white/10 focus-within:border-[#D4AF5A] focus-within:ring-2 focus-within:ring-[#D4AF5A]/30'
              }`}>
                <div className="inline-flex items-center px-3.5 bg-slate-900 border-r border-white/10 text-slate-300 text-xs font-mono font-bold select-none gap-1.5">
                  <span>🇮🇳</span>
                  <span className="text-slate-400">+91</span>
                </div>
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={10}
                  placeholder="9876543210"
                  value={formData.phone}
                  onBlur={() => setPhoneTouched(true)}
                  onChange={e => {
                    setPhoneTouched(true);
                    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setFormData({...formData, phone: digitsOnly});
                  }}
                  className="w-full px-4 py-2.5 bg-slate-950/80 text-white text-sm font-mono tracking-wider focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF5A] light:text-[#8E6514]" /> Confirm 10-Digit Mobile Number
                </label>
                {phonesMatch ? (
                  <span className="text-[11px] text-[#D4AF5A] light:text-[#8E6514] font-mono flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Matched
                  </span>
                ) : confirmPhoneTouched && (
                  <span className="text-[11px] text-rose-400 font-mono flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> Numbers do not match
                  </span>
                )}
              </div>
              <div className={`relative flex rounded-xl overflow-hidden border transition-all ${
                confirmPhoneTouched && !phonesMatch
                  ? 'border-rose-500'
                  : 'border-white/10 focus-within:border-[#D4AF5A] focus-within:ring-2 focus-within:ring-[#D4AF5A]/30'
              }`}>
                <div className="inline-flex items-center px-3.5 bg-slate-900 border-r border-white/10 text-slate-300 text-xs font-mono font-bold select-none gap-1.5">
                  <span>🇮🇳</span>
                  <span className="text-slate-400">+91</span>
                </div>
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="Re-enter your 10-digit number"
                  value={formData.confirmPhone}
                  onBlur={() => setConfirmPhoneTouched(true)}
                  onChange={e => {
                    setConfirmPhoneTouched(true);
                    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setFormData({...formData, confirmPhone: digitsOnly});
                  }}
                  className="w-full px-4 py-2.5 bg-slate-950/80 text-white text-sm font-mono tracking-wider focus:outline-none"
                />
              </div>
              <label className="mt-2.5 flex items-start gap-2 text-[11px] text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={phoneOwnershipConfirmed}
                  onChange={e => setPhoneOwnershipConfirmed(e.target.checked)}
                  className="mt-0.5 accent-[#D4AF5A] rounded cursor-pointer"
                />
                <span>
                  I verify this is my active personal 10-digit mobile number (used for UPI payment verification and license support).
                </span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                <School className="w-3.5 h-3.5 text-slate-400" /> College / University Name
              </label>
              <input 
                required 
                type="text" 
                value={formData.collegeName} 
                onChange={e => setFormData({...formData, collegeName: e.target.value})} 
                placeholder="e.g. Saveetha School of Engineering"
                className="w-full px-4 py-2.5 bg-slate-950/80 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4AF5A]/40 focus:border-[#D4AF5A] text-white text-sm font-mono transition-all" 
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#D4AF5A] light:text-[#8E6514]" /> Department
              </label>
              <select
                required
                value={formData.department}
                onChange={e => setFormData({...formData, department: e.target.value})}
                className="w-full px-4 py-2.5 bg-slate-950/80 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4AF5A]/40 focus:border-[#D4AF5A] text-white text-sm font-mono transition-all"
              >
                <option value="" disabled className="bg-slate-950">Select your department</option>
                {COMMON_DEPARTMENTS.map(dept => (
                  <option key={dept} value={dept} className="bg-slate-950">{dept}</option>
                ))}
              </select>
              {formData.department === 'Other' && (
                <input
                  required
                  type="text"
                  value={formData.customDepartment}
                  onChange={e => setFormData({...formData, customDepartment: e.target.value})}
                  placeholder="Enter your department (e.g. Biotechnology)"
                  className="mt-2 w-full px-4 py-2.5 bg-slate-950/80 border border-[#D4AF5A]/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4AF5A]/40 focus:border-[#D4AF5A] text-white text-sm font-mono transition-all"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-slate-400" /> Academic Year
              </label>
              <input 
                required 
                type="text" 
                value={formData.academicYear} 
                onChange={e => setFormData({...formData, academicYear: e.target.value})} 
                className="w-full px-4 py-2.5 bg-slate-950/80 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4AF5A]/40 focus:border-[#D4AF5A] text-white text-sm font-mono transition-all" 
                placeholder="e.g. 3rd Year" 
              />
            </div>

            <div className="pt-4 flex gap-3">
              <button 
                type="button" 
                onClick={() => setStep(1)} 
                className="flex-1 py-3 bg-slate-800/80 hover:bg-slate-800 border border-white/10 rounded-xl font-medium cursor-pointer text-xs font-mono flex items-center justify-center gap-2 transition-colors text-slate-300"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Packages
              </button>
              <button 
                type="submit" 
                disabled={verifyingDetails}
                className="flex-1 py-3 bg-[#D4AF5A] hover:bg-[#E2C275] disabled:opacity-50 text-slate-950 rounded-xl font-bold cursor-pointer text-xs font-mono uppercase tracking-wider shadow-lg shadow-[#D4AF5A]/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              >
                <span>{verifyingDetails ? 'Verifying Details...' : 'Continue to Payment'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* STEP 3: UPI Payment Card */}
      {step === 3 && (
        <div className="max-w-xl mx-auto rounded-2xl bg-slate-900/80 border border-white/10 p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">
          <div className="text-center space-y-1.5 border-b border-white/10 pb-5">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#D4AF5A]/10 border border-[#D4AF5A]/30 text-[#E2C275] light:text-[#9A7422] font-mono text-xs font-semibold">
              <CreditCard className="w-3.5 h-3.5" /> Step 3 • UPI Payment Settlement
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Direct UPI Payment
            </h2>
            <p className="text-xs text-slate-400">
              Scan the QR code or transfer the exact amount to the official merchant VPA using any UPI app (GPay, PhonePe, Paytm).
            </p>
          </div>
          
          {/* Payment Terminal Card */}
          <div className="rounded-xl border border-white/10 bg-slate-950/80 p-5 space-y-5">
            {/* Amount Card */}
            <div className="text-center pb-2 border-b border-white/5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block mb-0.5">
                Total Amount Payable
              </span>
              <div className="text-3xl sm:text-4xl font-extrabold text-[#D4AF5A] light:text-[#8E6514] tracking-tight font-mono">
                ₹{selectedPrice.toLocaleString('en-IN')}
              </div>
              <span className="text-xs font-mono text-slate-300 mt-1 block">
                {selectedPackage?.package_name} • {selectedLabel}
              </span>
            </div>

            {/* Dynamic QR Code & Merchant VPA */}
            <div className="flex flex-col sm:flex-row items-center gap-5 justify-center py-2">
              <div className="p-2.5 bg-white rounded-xl shadow-md shrink-0 flex items-center justify-center">
                <img 
                  src={qrCodeUrl} 
                  alt="UPI Payment QR Code" 
                  className="w-36 h-36 object-contain"
                  onError={(e) => {
                    // Fallback to hidden if QR server unreachable
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>

              <div className="space-y-3 text-center sm:text-left flex-1">
                <div>
                  <span className="text-[11px] font-mono text-slate-400 block">Merchant Name</span>
                  <span className="text-sm font-semibold text-white">{merchantUpiName || 'Phantom Lead'}</span>
                </div>
                
                <div>
                  <span className="text-[11px] font-mono text-slate-400 block mb-1">Official UPI VPA</span>
                  <div className="inline-flex items-center gap-2 p-2 rounded-lg bg-black/60 border border-white/10">
                    <span className="font-mono text-xs text-[#E2C275] light:text-[#9A7422] font-bold select-all">
                      {merchantUpiId || 'phantomlead@upi'}
                    </span>
                    <button
                      type="button"
                      onClick={copyUpiId}
                      className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                      title="Copy UPI ID"
                    >
                      {copiedUpi ? <Check className="w-3.5 h-3.5 text-[#D4AF5A] light:text-[#8E6514]" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {copiedUpi && (
                  <span className="text-[11px] text-[#D4AF5A] light:text-[#8E6514] font-mono block">
                    ✓ UPI ID copied to clipboard!
                  </span>
                )}

                {/* Specific UPI Application Payment Guide & Warning Box */}
                <div className="mt-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] font-mono text-amber-300 space-y-1.5 text-left">
                  <div className="font-bold flex items-center gap-1.5 text-amber-200 uppercase tracking-wide">
                    <span>📱 In UPI Application:</span>
                  </div>
                  <div className="text-slate-200">
                    In <strong className="text-white">GPay</strong> &rarr; Select <span className="text-[#E2C275] light:text-[#9A7422] font-bold">"Pay to anyone"</span> &rarr; Enter the UPI ID above and pay the exact amount.
                  </div>
                  <div className="text-rose-300 text-[10.5px] font-semibold pt-1 border-t border-amber-500/20">
                    ⚠️ <strong>Notice:</strong> If the transferred amount is less than the selected plan price, the payment will be rejected, refunded, and your license will not be issued.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Payment Instructions */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-white/10 space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-300 font-semibold block flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#D4AF5A] light:text-[#8E6514]" /> How to Complete Payment:
            </span>
            <ol className="space-y-1.5 text-xs text-slate-400 list-decimal list-inside leading-relaxed">
              <li>Open Google Pay, PhonePe, or Paytm and scan the QR or pay to the UPI ID above.</li>
              <li>Complete the payment of <strong className="text-white font-mono">₹{selectedPrice.toLocaleString('en-IN')}</strong>.</li>
              <li>Find the <strong className="text-white">12-digit UPI Reference / UTR Number</strong> in your transaction receipt.</li>
              <li>Paste the UTR number below and submit for instant verification.</li>
            </ol>
          </div>

          {/* Next Steps Roadmap */}
          <div className="p-4 rounded-xl bg-slate-950/40 border border-white/5 space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-medium block">
              What Happens Next:
            </span>
            <ul className="space-y-1.5 text-xs text-slate-400">
              {installationSteps.map((stepText, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#D4AF5A] light:text-[#8E6514] font-mono text-[11px] font-bold">0{idx + 1}.</span>
                  <span>{stepText}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* UTR Submission Form */}
          <form onSubmit={handlePaymentSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 text-center">
                Enter 12-Digit UPI Reference / UTR Number
              </label>
              <input 
                required 
                type="text" 
                maxLength={24}
                value={formData.upiId} 
                onChange={e => setFormData({...formData, upiId: e.target.value})} 
                className="w-full px-4 py-3 bg-slate-950/80 border border-white/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4AF5A]/40 focus:border-[#D4AF5A] font-mono text-center text-lg text-white font-bold tracking-wider transition-all placeholder:text-slate-600" 
                placeholder="e.g. 403819284719" 
              />
              <span className="text-[11px] text-slate-500 mt-1 block text-center">
                Found on your payment app receipt as "UPI Ref ID" or "UTR Number".
              </span>
            </div>

            <div className="pt-2 flex gap-3">
              <button 
                type="button" 
                onClick={() => setStep(2)} 
                className="flex-1 py-3 bg-slate-800/80 hover:bg-slate-800 border border-white/10 rounded-xl font-medium cursor-pointer text-xs font-mono flex items-center justify-center gap-2 transition-colors text-slate-300"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Details
              </button>
              <button 
                type="submit" 
                disabled={submittingPayment}
                className="flex-1 py-3 bg-[#D4AF5A] hover:bg-[#E2C275] disabled:opacity-50 text-slate-950 rounded-xl font-bold cursor-pointer text-xs font-mono uppercase tracking-wider shadow-lg shadow-[#D4AF5A]/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              >
                {submittingPayment ? (
                  <span>Recording UTR...</span>
                ) : (
                  <>
                    <span>Submit Payment Proof</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Post-Purchase Star Rating & Feedback Box */}
      <FeedbackModal
        isOpen={showPurchaseFeedback}
        onClose={() => setShowPurchaseFeedback(false)}
        customerId={currentUserId}
        customerEmail={currentUserEmail}
        customerName={formData.fullName}
        packageName={lastPurchasedPackage}
        onSubmitted={() => {
          setShowPurchaseFeedback(false);
        }}
      />
    </div>
  );
};
