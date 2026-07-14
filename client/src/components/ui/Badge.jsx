export default function Badge({ children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${className}`}
    >
      {children}
    </span>
  );
}
