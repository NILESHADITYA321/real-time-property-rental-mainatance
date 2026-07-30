import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { Amenity, AmenityBooking } from '../../types.js';
import { formatINR } from '../../utils/formatters.js';
import { api } from '../../services/api.js';
import { BookingModal } from './BookingModal.js';
import {
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  XCircle,
  Building,
  Plus,
  ShieldCheck,
  Search
} from 'lucide-react';

export const AmenityCenter: React.FC = () => {
  const { currentUser } = useAuth();
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [bookings, setBookings] = useState<AmenityBooking[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAmenity, setSelectedAmenity] = useState<Amenity | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [currentUser?.id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [aList, bList] = await Promise.all([
        api.getAmenities(),
        api.getBookings(currentUser?.id)
      ]);
      setAmenities(aList);
      setBookings(bList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (bookingId: string) => {
    if (!currentUser) return;
    try {
      await api.checkInBooking(bookingId, currentUser.id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCheckOut = async (bookingId: string) => {
    if (!currentUser) return;
    try {
      await api.checkOutBooking(bookingId, currentUser.id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!currentUser) return;
    if (confirm('Are you sure you want to cancel this booking?')) {
      try {
        await api.cancelBooking(bookingId, currentUser.id);
        loadData();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const filteredAmenities = amenities.filter((a) =>
    a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.propertyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            Shared Amenities & Slot Reservations
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            Automated conflict-prevention engine ensures zero double-bookings
          </p>
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search amenities or properties..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Amenities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredAmenities.map((amenity) => (
          <div
            key={amenity.id}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden flex flex-col justify-between hover:border-emerald-500 dark:hover:border-emerald-500 transition-all"
          >
            <div className="relative">
              <img
                src={amenity.imageUrl}
                alt={amenity.name}
                className="w-full h-40 object-cover"
              />
              <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-900/80 text-white backdrop-blur-md">
                {amenity.category}
              </span>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                  {amenity.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1 font-medium">
                  <Building className="w-3.5 h-3.5 text-indigo-500" />
                  {amenity.propertyName}
                </p>

                <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">
                  {amenity.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-indigo-500" />
                    Capacity: <strong className="text-slate-800 dark:text-slate-200">{amenity.capacity} guests</strong>
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    Hours: <strong className="text-slate-800 dark:text-slate-200">{amenity.openTime} - {amenity.closeTime}</strong>
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs px-2.5 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-lg border border-emerald-100 dark:border-emerald-900/50">
                  <span className="text-slate-600 dark:text-slate-300 font-medium">Slot Fee:</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    {amenity.bookingFee ? formatINR(amenity.bookingFee) : 'Free for Residents'}
                  </span>
                </div>

                <button
                  id={`book-amenity-btn-${amenity.id}`}
                  onClick={() => {
                    setSelectedAmenity(amenity);
                    setIsBookingOpen(true);
                  }}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-1.5"
                >
                  <Calendar className="w-4 h-4" />
                  Reserve Time Slot
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Booking History & Active Reservations Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
          <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          Active Reservations & Usage History
        </h3>

        {bookings.length === 0 ? (
          <div className="text-center py-8 text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            <p className="text-xs">No amenity reservations found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold uppercase text-[10px]">
                  <th className="py-2.5 px-3">Amenity</th>
                  <th className="py-2.5 px-3">Reserved By</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Slot Time</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-3 px-3 font-bold text-slate-900 dark:text-slate-100">
                      {b.amenityName}
                    </td>
                    <td className="py-3 px-3 text-slate-700 dark:text-slate-300">
                      {b.userName} ({b.userUnit || 'Unit 302'})
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-800 dark:text-slate-200">
                      {b.bookingDate}
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-400">
                      {b.startTime} - {b.endTime}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                        b.status === 'checked_in'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : b.status === 'confirmed'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                          : b.status === 'completed'
                          ? 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
                          : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                      }`}>
                        {b.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {b.status === 'confirmed' && (
                          <button
                            onClick={() => handleCheckIn(b.id)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-md text-[11px]"
                          >
                            Check In
                          </button>
                        )}
                        {b.status === 'checked_in' && (
                          <button
                            onClick={() => handleCheckOut(b.id)}
                            className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-md text-[11px]"
                          >
                            Check Out
                          </button>
                        )}
                        {b.status !== 'cancelled' && b.status !== 'completed' && (
                          <button
                            onClick={() => handleCancelBooking(b.id)}
                            className="p-1 text-slate-400 hover:text-red-600 rounded-md"
                            title="Cancel booking"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Booking Slot Modal */}
      <BookingModal
        amenity={selectedAmenity}
        isOpen={isBookingOpen}
        onClose={() => {
          setIsBookingOpen(false);
          setSelectedAmenity(null);
        }}
        onSuccess={loadData}
      />
    </div>
  );
};
