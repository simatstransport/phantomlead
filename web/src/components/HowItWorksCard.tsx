import { Terminal, Sparkles, ShieldCheck, Lock } from 'lucide-react';

export const HowItWorksCard = () => {
  return (
    <section className="mt-8 relative overflow-hidden rounded-2xl glass-panel p-6 sm:p-8 shadow-2xl border border-white/10 light:border-stone-200">
      {/* Subtle Forest Night & Gold Ambient Orbs */}
      <div className="absolute -top-12 -right-12 w-64 h-64 bg-[#D4AF5A]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#D4AF5A]/12 light:bg-[#9A7422]/10 text-[#D4AF5A] light:text-[#8E6514] border border-[#D4AF5A]/30 light:border-[#9A7422]/30 uppercase tracking-wider flex items-center gap-1.5 font-mono shadow-sm">
              <ShieldCheck className="w-4 h-4 text-[#D4AF5A] light:text-[#9A7422]" /> How It Works
            </span>
            <span className="text-xs text-[#B5BCAD] light:text-slate-600 font-mono px-2.5 py-0.5 rounded-full bg-[#0C1612]/60 light:bg-[#EFECE0] border border-white/10 light:border-stone-300">
              SEB v3.10.2 Verified
            </span>
          </div>
          <span className="text-xs font-mono text-emerald-400 light:text-emerald-700 flex items-center gap-1.5 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 light:bg-emerald-600 animate-pulse" />
            Hardened Safe Exam Environment
          </span>
        </div>

        <h3 className="text-xl sm:text-2xl font-black text-[#EAE6D8] light:text-[#12211B] mb-2 tracking-tight">
          Next-Gen AI Suite for Safe Exam Browser: <span className="text-gradient-gold">Zero-Lag In-Session Pasting</span>
        </h3>

        <p className="text-sm text-[#B5BCAD] light:text-slate-600 leading-relaxed max-w-3xl mb-8">
          Enables seamless, fluid AI-powered Java and coding answer pasting directly inside{' '}
          <strong className="text-[#D4AF5A] light:text-[#8E6514] font-semibold underline decoration-[#D4AF5A]/45 underline-offset-2">SafeExamBrowser 3.10.2</strong>. 
          The suite operates in low-level memory, invisible to browser heuristics and screen blockers.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-6 border-t border-white/10 light:border-stone-200">
          {/* Card 1: SEB Execution */}
          <div className="glass-panel-interactive rounded-2xl p-5 group border border-[#D4AF5A]/25 light:border-stone-200 hover:border-[#D4AF5A]/55 relative overflow-hidden">
            <div className="w-12 h-12 rounded-xl bg-[#D4AF5A]/15 light:bg-[#D4AF5A]/15 border border-[#D4AF5A]/35 flex items-center justify-center text-[#D4AF5A] light:text-[#9A7422] mb-4 group-hover:scale-105 transition-transform">
              <Terminal className="w-6 h-6" />
            </div>
            <div className="inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase bg-[#D4AF5A]/12 text-[#D4AF5A] light:text-[#8E6514] border border-[#D4AF5A]/25 mb-2">
              CORE PROTOCOL
            </div>
            <h4 className="text-base font-bold text-[#EAE6D8] light:text-[#12211B] mb-2 group-hover:text-[#D4AF5A] light:group-hover:text-[#9A7422] transition-colors">
              SEB 3.10.2 Native Injection
            </h4>
            <p className="text-xs text-[#B5BCAD] light:text-slate-600 leading-relaxed">
              Bypasses browser clipboard lockdown smoothly. Paste Java, Python, and C answers without triggering browser security alerts.
            </p>
          </div>

          {/* Card 2: Viva Answer Producer */}
          <div className="glass-panel-interactive rounded-2xl p-5 group border border-purple-500/20 light:border-stone-200 hover:border-purple-400/50 relative overflow-hidden">
            <div className="w-12 h-12 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 light:text-purple-700 mb-4 group-hover:scale-105 transition-transform">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase bg-purple-500/10 text-purple-300 light:text-purple-700 border border-purple-500/20 mb-2">
              REAL-TIME AI
            </div>
            <h4 className="text-base font-bold text-[#EAE6D8] light:text-[#12211B] mb-2 group-hover:text-purple-300 light:group-hover:text-purple-700 transition-colors">
              Viva &amp; Code Synthesis
            </h4>
            <p className="text-xs text-[#B5BCAD] light:text-slate-600 leading-relaxed">
              Powered by high-speed Gemini AI models. Generates instant paragraph explanations, step-by-step logic, and syntax-correct code.
            </p>
          </div>

          {/* Card 3: Requirements */}
          <div className="glass-panel-interactive rounded-2xl p-5 group border border-emerald-500/20 light:border-stone-200 hover:border-emerald-400/50 relative overflow-hidden">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 light:text-emerald-700 mb-4 group-hover:scale-105 transition-transform">
              <Lock className="w-6 h-6" />
            </div>
            <div className="inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase bg-emerald-500/10 text-emerald-300 light:text-emerald-700 border border-emerald-500/20 mb-2">
              ZERO-FOOTPRINT DRM
            </div>
            <h4 className="text-base font-bold text-[#EAE6D8] light:text-[#12211B] mb-2 group-hover:text-emerald-300 light:group-hover:text-emerald-700 transition-colors">
              Hardware Lock &amp; Clean Wipe
            </h4>
            <p className="text-xs text-[#B5BCAD] light:text-slate-600 leading-relaxed">
              Binds securely to your single PC. When your session ends or license expires, auto-wipes all files leaving your host completely clean.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
