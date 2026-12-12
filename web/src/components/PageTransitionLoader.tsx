import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export const PageTransitionLoader = () => {
  const [loading, setLoading] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
    }, 280);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  if (!loading) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] h-[3px] pointer-events-none overflow-hidden bg-transparent">
      <div className="h-full w-full bg-gradient-to-r from-[#3DDC97] via-[#5CE5AA] to-[#E3F2EC] animate-[pageProgress_0.28s_cubic-bezier(0.16,1,0.3,1)_forwards] shadow-[0_0_12px_rgba(61,220,151,0.75)]" />
    </div>
  );
};
