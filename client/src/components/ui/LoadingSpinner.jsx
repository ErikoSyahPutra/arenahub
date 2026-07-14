export default function LoadingSpinner({ text = 'Memuat...', size = 'md' }) {
  const sizes = { sm: 'h-5 w-5 border-2', md: 'h-8 w-8 border-[3px]', lg: 'h-12 w-12 border-4' };

  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className={`animate-spin rounded-full border-gray-200 border-t-emerald-600 ${sizes[size]}`} />
      {text && <p className="mt-4 text-sm font-medium text-gray-500">{text}</p>}
    </div>
  );
}
