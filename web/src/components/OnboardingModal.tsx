import { useEffect, useState } from 'react';
import { supabase } from '../services/supabase';
import { User, School, GraduationCap, Building2, Check, AlertCircle } from 'lucide-react';
import {
  COMMON_DEPARTMENTS,
  validateRealHumanName,
  validateDepartment,
} from '../utils/profileValidation';

export const OnboardingModal = ({ session, onComplete }: { session: any, onComplete: () => void }) => {
  const [loading, setLoading] = useState(true);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [hadCoreProfile, setHadCoreProfile] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    college_name: '',
    department: '',
    custom_department: '',
    academic_year: ''
  });
  const [nameTouched, setNameTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const nameCheck = validateRealHumanName(formData.full_name);
  const resolvedDepartment =
    formData.department === 'Other'
      ? formData.custom_department.trim()
      : formData.department.trim();

  useEffect(() => {
    const checkProfile = async () => {
      if (!session?.user?.id) return;

      const { data, error } = await supabase
        .from('customers')
        .select('full_name, college_name, department, academic_year')
        .eq('user_id', session.user.id)
        .single();

      if (!error && data) {
        const hasValidName = Boolean(data.full_name && validateRealHumanName(data.full_name).isValid);
        const hasCore = Boolean(data.full_name && data.college_name && data.academic_year);
        setHadCoreProfile(hasCore);

        const savedDept = (data.department || '').trim();
        const isKnownDept = (COMMON_DEPARTMENTS as readonly string[]).includes(savedDept) && savedDept !== 'Other';

        setFormData({
          full_name: data.full_name || '',
          college_name: data.college_name || '',
          department: savedDept ? (isKnownDept ? savedDept : 'Other') : '',
          custom_department: savedDept && !isKnownDept ? savedDept : '',
          academic_year: data.academic_year || ''
        });

        if (!hasValidName || !data.college_name || !savedDept || !data.academic_year) {
          if (data.full_name && !hasValidName) {
            setNameTouched(true);
            setError('Please enter your genuine full name (random words or invalid characters are not accepted).');
          }
          setNeedsOnboarding(true);
        } else {
          onComplete(); // Already has everything
        }
      } else {
        // Customer record might not even exist yet
        setNeedsOnboarding(true);
      }
      setLoading(false);
    };

    checkProfile();
  }, [session, onComplete]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNameTouched(true);

    const nameValidation = validateRealHumanName(formData.full_name);
    if (!nameValidation.isValid) {
      setError(nameValidation.error || 'Please enter your genuine full name.');
      return;
    }

    const trimmedCollege = formData.college_name.trim();
    if (trimmedCollege.length < 3) {
      setError('Please enter your complete college or university name.');
      return;
    }

    const deptValidation = validateDepartment(resolvedDepartment);
    if (!deptValidation.isValid) {
      setError(deptValidation.error || 'Please select or enter your department.');
      return;
    }

    if (!formData.academic_year) {
      setError('Please select your academic year.');
      return;
    }

    setSubmitting(true);
    const cleanName = formData.full_name.trim().replace(/\s+/g, ' ');

    try {
      const { data, error: updateError } = await supabase.from('customers').update({
        full_name: cleanName,
        college_name: trimmedCollege,
        department: resolvedDepartment,
        academic_year: formData.academic_year,
        updated_at: new Date().toISOString()
      }).eq('user_id', session.user.id).select();

      if (updateError) throw updateError;
      
      if (!data || data.length === 0) {
        const { error: insertError } = await supabase.from('customers').insert({
          user_id: session.user.id,
          email: session.user.email,
          full_name: cleanName,
          college_name: trimmedCollege,
          department: resolvedDepartment,
          academic_year: formData.academic_year,
          phone: ''
        });
        if (insertError) throw insertError;
      }

      // Dispatch ONE-TIME High-Priority New Student Enrollment Alert only on first-time onboarding
      if (!hadCoreProfile) {
        const apiUrl = typeof window !== 'undefined' && window.location.hostname !== 'localhost'
          ? '/api/send-invoice'
          : 'http://localhost:3001/api/send-invoice';

        // 1. Alert Admin about new enrolled candidate
        fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            isNewUserAlert: true,
            candidateEmail: session.user.email,
            candidateName: cleanName,
            collegeName: trimmedCollege,
            department: resolvedDepartment,
            academicYear: formData.academic_year,
            timestamp: new Date().toISOString(),
          }),
        }).catch(err => console.warn('[Admin alert notice]:', err));

        // 2. Dispatch Welcome & Protocol Guidelines Email to Candidate
        fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            isWelcome: true,
            toEmail: session.user.email,
            toName: cleanName,
          }),
        }).catch(err => console.warn('[Candidate welcome mail error]:', err));
      }

      setNeedsOnboarding(false);
      onComplete();
    } catch (err: any) {
      setError(err.message || 'Could not save profile details.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !needsOnboarding) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="w-full max-w-md relative overflow-hidden rounded-3xl glass-panel p-7 sm:p-8 shadow-2xl border border-white/10 modal-enter my-auto">
        <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#D4AF5A]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-[#D4AF5A] animate-ping" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#E2C275] light:text-[#9A7422]">
              {hadCoreProfile ? 'PROFILE UPDATE REQUIRED' : 'FIRST TIME ENROLLMENT'}
            </span>
          </div>

          <h2 className="text-2xl font-black text-white tracking-tight mb-2">
            Complete Your Student Profile
          </h2>
          <p className="text-xs text-slate-400 mb-6 leading-relaxed">
            Please register your genuine academic details to configure your workstation and bind security licenses.
          </p>
          
          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 text-red-300 text-xs rounded-xl flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#D4AF5A] light:text-[#8E6514]" /> Full Name
                </label>
                {nameCheck.isValid ? (
                  <span className="text-[11px] text-[#D4AF5A] light:text-[#8E6514] font-mono flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Verified Format
                  </span>
                ) : nameTouched && (
                  <span className="text-[11px] text-rose-400 font-mono flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> Real name required
                  </span>
                )}
              </div>
              <input 
                type="text" 
                required
                value={formData.full_name} 
                onBlur={() => setNameTouched(true)}
                onChange={e => {
                  setNameTouched(true);
                  setFormData({...formData, full_name: e.target.value});
                }}
                className={`w-full px-4 py-2.5 bg-slate-950/70 border rounded-xl focus:outline-none focus:ring-2 text-white font-mono text-sm transition-all ${
                  nameTouched && !nameCheck.isValid
                    ? 'border-rose-500/70 focus:ring-rose-500/40 focus:border-rose-400'
                    : 'border-white/10 focus:ring-[#D4AF5A]/50 focus:border-[#D4AF5A]'
                }`}
                placeholder="e.g. Karthik Subramanian"
              />
              {nameTouched && !nameCheck.isValid && nameCheck.error && (
                <p className="text-[11px] text-rose-400 font-mono mt-1">{nameCheck.error}</p>
              )}
            </div>
            
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                <School className="w-3.5 h-3.5 text-purple-400" /> College / University Name
              </label>
              <input 
                type="text" 
                required
                value={formData.college_name} 
                onChange={e => setFormData({...formData, college_name: e.target.value})}
                className="w-full px-4 py-2.5 bg-slate-950/70 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-400 text-white font-mono text-sm transition-all"
                placeholder="e.g. Saveetha School of Engineering"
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
                className="w-full px-4 py-2.5 bg-slate-950/70 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4AF5A]/50 focus:border-[#D4AF5A] text-white font-mono text-sm transition-all"
              >
                <option value="" disabled className="bg-slate-950">Select your department</option>
                {COMMON_DEPARTMENTS.map(dept => (
                  <option key={dept} value={dept} className="bg-slate-950">{dept}</option>
                ))}
              </select>
              {formData.department === 'Other' && (
                <input
                  type="text"
                  required
                  value={formData.custom_department}
                  onChange={e => setFormData({...formData, custom_department: e.target.value})}
                  className="mt-2 w-full px-4 py-2.5 bg-slate-950/70 border border-[#D4AF5A]/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4AF5A]/50 focus:border-[#D4AF5A] text-white font-mono text-sm transition-all"
                  placeholder="Enter your department (e.g. Biotechnology)"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-pink-400" /> Academic Year
              </label>
              <select 
                required
                value={formData.academic_year} 
                onChange={e => setFormData({...formData, academic_year: e.target.value})}
                className="w-full px-4 py-2.5 bg-slate-950/70 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/50 focus:border-pink-400 text-white font-mono text-sm transition-all"
              >
                <option value="" disabled className="bg-slate-950">Select your year</option>
                <option value="1st Year" className="bg-slate-950">1st Year</option>
                <option value="2nd Year" className="bg-slate-950">2nd Year</option>
                <option value="3rd Year" className="bg-slate-950">3rd Year</option>
                <option value="4th Year" className="bg-slate-950">4th Year</option>
                <option value="Graduated" className="bg-slate-950">Graduated / Alumni</option>
              </select>
            </div>

            <button 
              type="submit" 
              disabled={submitting}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-[#D4AF5A] via-indigo-600 to-purple-600 hover:from-[#E2C275] hover:to-purple-500 text-white font-bold font-mono text-xs uppercase tracking-wider rounded-xl transition-all mt-6 disabled:opacity-50 shadow-lg shadow-indigo-500/30 cursor-pointer active:scale-95"
            >
              {submitting ? 'Configuring Profile...' : 'Save & Enter Platform'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
