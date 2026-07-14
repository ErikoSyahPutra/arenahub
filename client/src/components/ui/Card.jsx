export default function Card({ children, className = '', onClick }) {
  return (
    <div onClick={onClick} className={`rounded-2xl border border-gray-100 bg-white shadow-sm ring-1 ring-gray-900/5 ${onClick ? 'cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-900/5 hover:ring-gray-900/10' : ''} ${className}`}>
      {children}
    </div>
  );
}
