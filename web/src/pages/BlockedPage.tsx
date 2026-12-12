import { LogOut, ShieldBan } from 'lucide-react';
import { supabase } from '../services/supabase';

const SIDE_EMOJIS = [
  '😂', '🤡', '🤣', '💀', '🕵️‍♂️', '👀', '🙈', '🙉',
  '🙊', '😜', '🤪', '🚨', '🚫', '💩', '🐒', '🎭',
  '🫵', '😈', '🔥', '🤓', '🤦‍♂️', '💥', '😵‍💫', '🫡',
];

const RING_POSITIONS: Array<{
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  rotate: string;
  size: string;
  delay: string;
}> = [
  // Top edge
  { top: '3%', left: '4%', rotate: '-14deg', size: 'text-4xl sm:text-5xl', delay: '0s' },
  { top: '4%', left: '16%', rotate: '12deg', size: 'text-3xl sm:text-4xl', delay: '0.2s' },
  { top: '2%', left: '28%', rotate: '-8deg', size: 'text-4xl sm:text-5xl', delay: '0.4s' },
  { top: '5%', left: '41%', rotate: '18deg', size: 'text-3xl sm:text-4xl', delay: '0.1s' },
  { top: '3%', left: '54%', rotate: '-12deg', size: 'text-4xl sm:text-5xl', delay: '0.5s' },
  { top: '4%', left: '67%', rotate: '10deg', size: 'text-3xl sm:text-4xl', delay: '0.3s' },
  { top: '2%', left: '80%', rotate: '-16deg', size: 'text-4xl sm:text-5xl', delay: '0.6s' },
  { top: '4%', right: '3%', rotate: '14deg', size: 'text-4xl sm:text-5xl', delay: '0.2s' },

  // Second top band
  { top: '13%', left: '8%', rotate: '16deg', size: 'text-3xl sm:text-4xl', delay: '0.7s' },
  { top: '12%', left: '22%', rotate: '-10deg', size: 'text-3xl sm:text-4xl', delay: '0.3s' },
  { top: '14%', right: '21%', rotate: '11deg', size: 'text-3xl sm:text-4xl', delay: '0.5s' },
  { top: '13%', right: '7%', rotate: '-18deg', size: 'text-3xl sm:text-4xl', delay: '0.1s' },

  // Left side column
  { top: '23%', left: '3%', rotate: '-12deg', size: 'text-4xl sm:text-5xl', delay: '0.4s' },
  { top: '34%', left: '6%', rotate: '15deg', size: 'text-3xl sm:text-4xl', delay: '0.2s' },
  { top: '46%', left: '2%', rotate: '-16deg', size: 'text-4xl sm:text-5xl', delay: '0.6s' },
  { top: '58%', left: '7%', rotate: '12deg', size: 'text-3xl sm:text-4xl', delay: '0.1s' },
  { top: '70%', left: '3%', rotate: '-10deg', size: 'text-4xl sm:text-5xl', delay: '0.5s' },
  { top: '81%', left: '8%', rotate: '18deg', size: 'text-3xl sm:text-4xl', delay: '0.3s' },

  // Right side column
  { top: '24%', right: '3%', rotate: '14deg', size: 'text-4xl sm:text-5xl', delay: '0.2s' },
  { top: '36%', right: '6%', rotate: '-14deg', size: 'text-3xl sm:text-4xl', delay: '0.5s' },
  { top: '48%', right: '2%', rotate: '16deg', size: 'text-4xl sm:text-5xl', delay: '0.1s' },
  { top: '60%', right: '7%', rotate: '-12deg', size: 'text-3xl sm:text-4xl', delay: '0.4s' },
  { top: '71%', right: '3%', rotate: '10deg', size: 'text-4xl sm:text-5xl', delay: '0.6s' },
  { top: '82%', right: '8%', rotate: '-16deg', size: 'text-3xl sm:text-4xl', delay: '0.3s' },

  // Inner flanks (left/right of center card on wide screens)
  { top: '30%', left: '14%', rotate: '9deg', size: 'text-3xl sm:text-4xl', delay: '0.8s' },
  { top: '52%', left: '13%', rotate: '-11deg', size: 'text-3xl sm:text-4xl', delay: '0.4s' },
  { top: '74%', left: '15%', rotate: '14deg', size: 'text-3xl sm:text-4xl', delay: '0.2s' },
  { top: '31%', right: '14%', rotate: '-9deg', size: 'text-3xl sm:text-4xl', delay: '0.7s' },
  { top: '53%', right: '13%', rotate: '12deg', size: 'text-3xl sm:text-4xl', delay: '0.3s' },
  { top: '75%', right: '15%', rotate: '-14deg', size: 'text-3xl sm:text-4xl', delay: '0.6s' },

  // Bottom edge
  { bottom: '4%', left: '4%', rotate: '14deg', size: 'text-4xl sm:text-5xl', delay: '0.2s' },
  { bottom: '5%', left: '17%', rotate: '-12deg', size: 'text-3xl sm:text-4xl', delay: '0.5s' },
  { bottom: '3%', left: '30%', rotate: '16deg', size: 'text-4xl sm:text-5xl', delay: '0.1s' },
  { bottom: '6%', left: '43%', rotate: '-10deg', size: 'text-3xl sm:text-4xl', delay: '0.4s' },
  { bottom: '3%', left: '56%', rotate: '15deg', size: 'text-4xl sm:text-5xl', delay: '0.6s' },
  { bottom: '5%', left: '69%', rotate: '-14deg', size: 'text-3xl sm:text-4xl', delay: '0.3s' },
  { bottom: '3%', left: '81%', rotate: '12deg', size: 'text-4xl sm:text-5xl', delay: '0.2s' },
  { bottom: '4%', right: '3%', rotate: '-18deg', size: 'text-4xl sm:text-5xl', delay: '0.7s' },
];

export const BlockedPage = ({ email }: { email?: string | null }) => {
  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  return (
    <div className="fixed inset-0 z-[100] min-h-screen w-full overflow-hidden bg-[#0C1612] flex items-center justify-center p-4 select-none">
      {/* Ambient red/mint glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.22)_0%,rgba(12,22,18,0.96)_65%)] pointer-events-none" />

      {/* All-sides funny emoji field */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {RING_POSITIONS.map((pos, idx) => {
          const emoji = SIDE_EMOJIS[idx % SIDE_EMOJIS.length];
          return (
            <span
              key={idx}
              aria-hidden="true"
              style={{
                top: pos.top,
                bottom: pos.bottom,
                left: pos.left,
                right: pos.right,
                transform: `rotate(${pos.rotate})`,
                animationDelay: pos.delay,
              }}
              className={`absolute ${pos.size} animate-bounce opacity-85 drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)]`}
            >
              {emoji}
            </span>
          );
        })}
      </div>

      {/* Center Warning Card */}
      <div className="relative z-10 w-full max-w-lg rounded-3xl border-2 border-rose-500/70 bg-black/90 backdrop-blur-2xl p-7 sm:p-10 text-center shadow-[0_0_80px_rgba(244,63,94,0.45)] space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/20 border border-rose-500/50 text-rose-300 font-mono text-xs font-extrabold uppercase tracking-widest">
          <ShieldBan className="w-4 h-4 text-rose-400" />
          ACCOUNT BLOCKED 🚨🤡
        </div>

        <div className="text-5xl sm:text-6xl leading-none">
          😂🫵🤡💀
        </div>

        <div className="space-y-4">
          <h1 className="text-2xl sm:text-3xl font-black text-rose-400 tracking-tight uppercase leading-snug">
            You are login with fake credentials
          </h1>

          <p className="text-base sm:text-lg font-bold text-slate-100 leading-relaxed">
            Login with original credentials, mail, and name
          </p>

          <div className="py-4 px-6 rounded-2xl bg-gradient-to-r from-rose-600/30 via-amber-500/25 to-rose-600/30 border border-amber-400/50 shadow-inner">
            <p className="text-2xl sm:text-4xl font-black tracking-wide text-amber-300 uppercase drop-shadow">
              or else &ldquo; oombu &rdquo; 🤣💀
            </p>
          </div>
        </div>

        {email && (
          <p className="text-xs font-mono text-slate-400">
            Blocked Account: <span className="text-rose-300 font-bold">{email}</span>
          </p>
        )}

        <div className="pt-2">
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-slate-950 hover:bg-slate-200 font-mono font-black text-xs uppercase tracking-wider transition-all cursor-pointer active:scale-95 shadow-lg"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out &amp; Use Original Mail</span>
          </button>
        </div>
      </div>
    </div>
  );
};
