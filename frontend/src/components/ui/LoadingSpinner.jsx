export default function LoadingSpinner({ size = 'md', fullscreen = false }) {
  const sizes = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };
  const spinner = (
    <div className={`${sizes[size] || sizes.md} border-2 border-slate-700 border-t-blue-500 rounded-full animate-spin`} />
  );
  if (fullscreen) {
    return (
      <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center gap-4 z-50">
        <div className="w-12 h-12 border-2 border-slate-700 border-t-blue-500 rounded-full animate-spin" />
        <span className="text-slate-500 text-sm font-medium">Loading SmartLib...</span>
      </div>
    );
  }
  return spinner;
}
