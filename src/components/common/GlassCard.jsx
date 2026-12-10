import { motion } from 'framer-motion';

export default function GlassCard({
  children,
  className = '',
  hover = false,
  glow = false,
  delay = 0,
  onClick,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, delay, ease: [0.22, 1, 0.36, 1] }}
      onClick={onClick}
      className={`glass-panel rounded-2xl ${hover ? 'glass-panel-hover cursor-pointer' : ''} ${
        glow ? 'glow-border' : ''
      } ${className}`}
    >
      {children}
    </motion.div>
  );
}
