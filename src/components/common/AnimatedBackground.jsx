import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';

export default function AnimatedBackground() {
  const [mousePos, setMousePos] = useState({ x: -500, y: -500 });

  useEffect(() => {
    let frameId = null;
    const handleMouseMove = (e) => {
      if (frameId) return;
      frameId = requestAnimationFrame(() => {
        setMousePos({ x: e.clientX, y: e.clientY });
        frameId = null;
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, []);

  const particles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${(i * 17 + 7) % 96}%`,
        top: `${(i * 23 + 11) % 92}%`,
        size: (i % 3) + 1.5,
        duration: 12 + (i % 6) * 3,
        delay: (i % 5) * 1.2,
        isGold: i % 2 === 0,
      })),
    []
  );

  return (
    <div
      className="theme-bg-root pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#080808] transition-colors duration-300"
      aria-hidden="true"
    >
      {/* Subtle animated grid */}
      <div className="bg-grid-pattern absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]" />

      {/* Slowly moving blurred glowing orbs */}
      <motion.div
        animate={{
          x: [0, 60, -30, 0],
          y: [0, -40, 30, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-[#D97736]/[0.08] blur-[120px]"
      />

      <motion.div
        animate={{
          x: [0, -50, 40, 0],
          y: [0, 50, -35, 0],
          scale: [1, 0.94, 1.06, 1],
        }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-40 -right-24 h-[460px] w-[460px] rounded-full bg-[#E7B66B]/[0.06] blur-[130px]"
      />

      <motion.div
        animate={{
          x: [0, 35, -25, 0],
          y: [0, 25, -35, 0],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute left-1/2 top-1/3 h-[300px] w-[300px] -translate-x-1/2 rounded-full bg-[#D97736]/[0.04] blur-[110px]"
      />

      {/* Mouse-following ambient glow */}
      <div
        className="absolute h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-150 ease-out"
        style={{
          left: mousePos.x,
          top: mousePos.y,
          background:
            'radial-gradient(circle, rgba(217,119,54,0.08) 0%, rgba(231,182,107,0.03) 35%, transparent 70%)',
        }}
      />

      {/* Subtle golden/orange ambient particles */}
      {particles.map((p) => (
        <motion.span
          key={p.id}
          initial={{ opacity: 0.15, y: 0 }}
          animate={{
            y: [-14, 14, -14],
            x: [-8, 8, -8],
            opacity: [0.15, 0.5, 0.15],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
          }}
          className={`absolute rounded-full ${
            p.isGold
              ? 'bg-[#E7B66B] shadow-[0_0_8px_rgba(231,182,107,0.5)]'
              : 'bg-[#D97736] shadow-[0_0_8px_rgba(217,119,54,0.5)]'
          }`}
        />
      ))}
    </div>
  );
}
