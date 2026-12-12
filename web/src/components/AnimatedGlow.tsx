export const AnimatedGlow = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 transition-opacity duration-500">
      {/* Subtle radial Gold accent lighting on Forest Night (Dark) and Parchment (Light) */}
      <div
        className="absolute inset-0 opacity-90 light:opacity-30"
        style={{
          background:
            'radial-gradient(55% 42% at 88% 8%, rgba(212, 175, 90, 0.075) 0%, transparent 72%), radial-gradient(48% 40% at 10% 90%, rgba(212, 175, 90, 0.04) 0%, transparent 75%)',
        }}
      />
      <div
        className="hidden light:block absolute inset-0 opacity-65"
        style={{
          background:
            'radial-gradient(55% 42% at 88% 8%, rgba(212, 175, 90, 0.12) 0%, transparent 72%), radial-gradient(48% 40% at 10% 90%, rgba(154, 116, 34, 0.05) 0%, transparent 75%)',
        }}
      />
    </div>
  );
};
