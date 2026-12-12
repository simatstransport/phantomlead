export const MatrixBackground = () => {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      style={{ contain: 'strict' }}
    >
      {/* Subtle Forest Gold Coordinate Grid */}
      <div
        className="absolute inset-0 opacity-60 light:opacity-35"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(212, 175, 90, 0.03) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(212, 175, 90, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
        }}
      />

      {/* Micro-dot matrix */}
      <div
        className="absolute inset-0 opacity-30 light:opacity-20"
        style={{
          backgroundImage: 'radial-gradient(rgba(212, 175, 90, 0.30) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
    </div>
  );
};
