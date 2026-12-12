export const AnimatedGlow = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 transition-opacity duration-500">
      {/* Subtle radial Forest Night & Gold lighting */}
      <div
        className="absolute inset-0 opacity-90 light:opacity-35"
        style={{
          background:
            'radial-gradient(60% 45% at 88% 8%, rgba(212, 175, 90, 0.085) 0%, transparent 70%), radial-gradient(50% 45% at 8% 88%, rgba(30, 48, 40, 0.55) 0%, transparent 75%)',
        }}
      />
      <div
        className="hidden light:block absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(60% 45% at 88% 8%, rgba(212, 175, 90, 0.14) 0%, transparent 70%), radial-gradient(50% 45% at 8% 88%, rgba(18, 33, 27, 0.04) 0%, transparent 75%)',
        }}
      />
    </div>
  );
};
