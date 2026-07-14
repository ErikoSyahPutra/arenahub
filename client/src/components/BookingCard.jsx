import Link from 'next/link';
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils';
import Card from './ui/Card';
import Badge from './ui/Badge';

export default function BookingCard({ booking }) {
  return (
    <Link href={`/bookings/${booking.id}`} className="block h-full">
      <Card className="group flex h-full flex-col justify-between p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-emerald-100">
        <div>
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate font-bold text-gray-900 group-hover:text-emerald-600 transition-colors">{booking.field?.name}</h3>
              <p className="text-xs font-semibold text-gray-400 mt-0.5">{booking.tenant?.name}</p>
            </div>
            <Badge className={`${getStatusColor(booking.status)} shrink-0`}>{booking.status}</Badge>
          </div>
          
          <div className="space-y-2 mt-4 pt-4 border-t border-gray-100 text-xs text-gray-500">
            <div className="flex items-center gap-2 font-medium">
              {/* Iconsax Calendar Icon */}
              <svg className="h-4 w-4 text-gray-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="4" width="18" height="16" rx="4" />
                <path strokeLinecap="round" d="M16 2v4M8 2v4M3 9h18" />
              </svg>
              <span>{formatDate(booking.date)}</span>
            </div>
            
            <div className="flex items-center gap-2 font-medium">
              {/* Iconsax Clock Icon */}
              <svg className="h-4 w-4 text-gray-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="9" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 7v5l3 2" />
              </svg>
              <span>{booking.startTime} - {booking.endTime}</span>
            </div>
          </div>
        </div>
        
        <div className="mt-5 pt-3 flex items-baseline justify-between border-t border-gray-100 border-dashed">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Total Biaya</span>
          <span className="text-lg font-extrabold text-emerald-600">{formatCurrency(booking.totalPrice)}</span>
        </div>
      </Card>
    </Link>
  );
}
