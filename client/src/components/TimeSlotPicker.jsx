'use client';

import { generateTimeSlots, isSlotBooked } from '@/lib/utils';

export default function TimeSlotPicker({ field, bookedSlots = [], selectedSlots = [], onToggleSlot }) {
  const slots = generateTimeSlots(field?.openTime, field?.closeTime);

  return (
    <div>
      <h3 className="mb-3 font-bold text-gray-900">Pilih Jam</h3>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        {slots.map((slot) => {
          const booked = isSlotBooked(slot, bookedSlots);
          const selected = selectedSlots.some((item) => item.start === slot.start);
          const className = booked
            ? 'cursor-not-allowed border-gray-100 bg-gray-50 text-gray-300'
            : selected
              ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-600/30'
              : 'border-gray-200 bg-white text-gray-700 hover:border-emerald-400 hover:text-emerald-600';

          return (
            <button
              key={slot.start}
              type="button"
              disabled={booked}
              className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all duration-200 ${className}`}
              onClick={() => !booked && onToggleSlot(slot)}
            >
              {slot.start}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-gray-500">
        <span className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded bg-emerald-600"></span> Dipilih</span>
        <span className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded border border-gray-200 bg-white"></span> Tersedia</span>
        <span className="flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded bg-gray-100"></span> Sudah dipesan</span>
      </div>
    </div>
  );
}
