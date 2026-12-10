import { Sparkles } from 'lucide-react';

export default function Logo({ size = 'md', showText = true }) {
  const sizes = {
    sm: { box: 'h-8 w-8 rounded-lg', icon: 'h-4 w-4', text: 'text-lg' },
    md: { box: 'h-9 w-9 rounded-xl', icon: 'h-5 w-5', text: 'text-xl' },
    lg: { box: 'h-11 w-11 rounded-2xl', icon: 'h-6 w-6', text: 'text-2xl' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${s.box} relative flex items-center justify-center bg-gradient-to-br from-[#D97736] to-[#E7B66B] shadow-[0_0_20px_rgba(217,119,54,0.35)]`}
      >
        <Sparkles className={`${s.icon} text-[#080808] stroke-[2.2]`} />
      </div>
      {showText && (
        <span className={`${s.text} font-bold tracking-tight text-[#F5F5F5]`}>
          Preply<span className="text-[#D97736]">.</span>
        </span>
      )}
    </div>
  );
}
