import { motion } from 'framer-motion';
import Logo from './Logo';

export default function SplashScreen({ message = 'Loading your AI career workspace...' }) {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.4, ease: 'easeInOut' } }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#080808] px-4"
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-[#D97736]/15 blur-[110px]" />

      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex flex-col items-center text-center"
      >
        <motion.div
          animate={{ scale: [1, 1.04, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Logo size="lg" />
        </motion.div>

        <div className="mt-7 h-1 w-44 overflow-hidden rounded-full bg-white/[0.08]">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#D97736] to-[#E7B66B]"
          />
        </div>

        <p className="mt-4 text-xs font-medium tracking-wide text-[#999999]">
          {message}
        </p>
      </motion.div>
    </motion.div>
  );
}
