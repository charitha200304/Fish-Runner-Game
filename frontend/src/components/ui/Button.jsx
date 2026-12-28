const VARIANTS = {
  primary: 'bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/25 hover:bg-cyan-300',
  glass: 'border border-white/10 bg-white/10 text-slate-100 hover:bg-white/20',
  danger: 'border border-rose-400/20 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25',
};

export default function Button({ variant = 'primary', className = '', ...props }) {
  return (
    <button
      type="button"
      className={`rounded-xl px-5 py-3 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
