export const MatrixBackground = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none">
      {/* Precision Obsidian & Mint Coordinate Grid */}
      <div
        className="absolute inset-0 opacity-[0.045] light:opacity-[0.06]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(61, 220, 151, 0.16) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(61, 220, 151, 0.16) 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 85% 75% at 50% 30%, black 20%, transparent 90%)',
          WebkitMaskImage: 'radial-gradient(ellipse 85% 75% at 50% 30%, black 20%, transparent 90%)',
        }}
      />
      {/* Subtle Mint Micro-Dot Matrix */}
      <div
        className="absolute inset-0 opacity-[0.03] light:opacity-[0.04]"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(61, 220, 151, 0.65) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
    </div>
  );
};
