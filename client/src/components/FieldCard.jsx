import Link from 'next/link';
import { FIELD_TYPE_LABELS, formatCurrency, getStatusColor } from '@/lib/utils';
import Card from './ui/Card';
import Badge from './ui/Badge';

export default function FieldCard({ field, tenantName }) {
  return (
    <Link href={`/fields/${field.id}`} className="block h-full">
      <Card className="group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-emerald-100">
        {/* Card Header Image */}
        <div className="relative h-44 w-full overflow-hidden bg-gray-100 shrink-0">
          {field.photo ? (
            <img src={field.photo} alt={field.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-50/30 to-emerald-100/30">
              {/* Iconsax Stadium Icon Style */}
              <svg className="h-10 w-10 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <path strokeLinecap="round" d="M12 3v18M3 12h18M12 12a3 3 0 100-6 3 3 0 000 6z" />
              </svg>
            </div>
          )}
          <div className="absolute right-3 top-3">
            <Badge className={getStatusColor(field.status)}>{field.status}</Badge>
          </div>
        </div>

        {/* Card Content Wrapper */}
        <div className="flex flex-1 flex-col justify-between p-5">
          <div className="space-y-1">
            <h3 className="font-bold text-gray-900 line-clamp-1 group-hover:text-emerald-600 transition-colors">{field.name}</h3>
            {tenantName && <p className="text-xs font-semibold text-gray-400">{tenantName}</p>}
            <p className="text-xs text-emerald-600 font-semibold">{FIELD_TYPE_LABELS[field.type] || field.type}</p>
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span className="flex items-center gap-1.5 font-medium">
                {/* Iconsax Clock Icon Style */}
                <svg className="h-4 w-4 text-gray-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="12" cy="12" r="9" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 7v5l3 2" />
                </svg>
                {field.openTime} - {field.closeTime}
              </span>
            </div>
            
            {field.facilities && (
              <p className="line-clamp-1 text-xs text-gray-400 flex items-center gap-1.5 font-medium">
                {/* Iconsax Info/Tag Icon Style */}
                <svg className="h-4 w-4 text-gray-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" d="M9 22h6M12 2v20M12 2a5 5 0 00-5 5v3a5 5 0 0010 0V7a5 5 0 00-5-5z" />
                </svg>
                {field.facilities}
              </p>
            )}
            
            <div className="flex items-baseline justify-between pt-2">
              <span className="text-xs text-gray-400 font-medium">Biaya Sewa</span>
              <div className="flex items-baseline gap-0.5">
                <span className="text-lg font-extrabold text-emerald-600">{formatCurrency(field.pricePerHour)}</span>
                <span className="text-[10px] text-gray-400 font-medium">/ jam</span>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
