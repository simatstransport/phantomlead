export const AnimatedGlow = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 select-none">
      {/* Top Center Soft Mint Ambient Glow (GPU-friendly radial gradient, zero filter blur) */}
      <div
        className="absolute inset-0 light:opacity-35"
        style={{
          background:
            'radial-gradient(ellipse 75% 42% at 50% 0%, rgba(61, 220, 151, 0.09) 0%, rgba(20, 28, 24, 0.25) 48%, transparent 80%)',
        }}
      />

      {/* Subtle Bottom-Right Deep Moss Mint Glow */}
      <div
        className="absolute inset-0 light:opacity-20"
        style={{
          background:
            'radial-gradient(circle 480px at 88% 92%, rgba(61, 220, 151, 0.05) 0%, transparent 72%)',
        }}
      />
    </div>
  );
};
