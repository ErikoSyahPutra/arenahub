import Navbar from '@/components/Navbar';

export default function MainLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="print:hidden">
        <Navbar />
      </div>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-gray-100 bg-gray-50 py-12 text-center text-sm text-gray-500 print:hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <span className="font-extrabold text-emerald-600 tracking-tight text-lg">ArenaHub</span>
            <div className="flex flex-wrap justify-center gap-6 text-xs text-gray-400">
              <a href="#" className="hover:text-emerald-600 transition-colors">Tentang Kami</a>
              <a href="#" className="hover:text-emerald-600 transition-colors">Syarat & Ketentuan</a>
              <a href="#" className="hover:text-emerald-600 transition-colors">Kebijakan Privasi</a>
              <a href="#" className="hover:text-emerald-600 transition-colors">Hubungi Kami</a>
            </div>
            <p className="text-xs text-gray-400">© {new Date().getFullYear()} ArenaHub. Hak Cipta Dilindungi.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
