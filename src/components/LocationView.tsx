import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  HelpCircle,
  Search,
  Star,
  X,
  Zap,
} from 'lucide-react';
import { CAMPUS_LOCATIONS } from '../data/sampleData';
import {
  LocationId,
  ReportMethod,
  Seat,
  SeatReview,
  SeatStatus,
} from '../types';
import {
  computeLocationStats,
  getSeatRatingSummary,
  getStatusLabel,
} from '../utils/helpers';
import Legend from './Legend';
import SeatPanel from './SeatPanel';

interface LocationViewProps {
  seats: Seat[];
  reviews: SeatReview[];
  selectedLocationId: LocationId;
  selectedSeatId: string | null;
  onSelectLocation: (locationId: LocationId) => void;
  onSelectSeat: (seatId: string | null) => void;
  onUpdateSeatStatus: (
    seatId: string,
    status: SeatStatus,
    method: ReportMethod,
    reporter?: string
  ) => void;
  onAddReview: (review: Omit<SeatReview, 'id' | 'createdAt'>) => void;
  onOpenQRPage: (seatId: string) => void;
  onBackHome: () => void;
}

type SeatFilter = 'all' | 'available' | 'occupied' | 'unknown' | 'power';

export default function LocationView({
  seats,
  reviews,
  selectedLocationId,
  selectedSeatId,
  onSelectLocation,
  onSelectSeat,
  onUpdateSeatStatus,
  onAddReview,
  onOpenQRPage,
  onBackHome,
}: LocationViewProps) {
  const [seatFilter, setSeatFilter] = useState<SeatFilter>('all');
  const [seatSearch, setSeatSearch] = useState('');

  const location =
    CAMPUS_LOCATIONS.find((l) => l.id === selectedLocationId) ??
    CAMPUS_LOCATIONS[0];

  const locationSeats = useMemo(
    () => seats.filter((s) => s.locationId === location.id),
    [seats, location.id]
  );

  const stats = useMemo(
    () => computeLocationStats(seats, location.id),
    [seats, location.id]
  );

  const filteredSeats = useMemo(() => {
    const q = seatSearch.trim().toLowerCase();
    return locationSeats.filter((seat) => {
      if (seatFilter === 'available' && seat.status !== 'available') return false;
      if (seatFilter === 'occupied' && seat.status !== 'occupied') return false;
      if (seatFilter === 'unknown' && seat.status !== 'unknown') return false;
      if (seatFilter === 'power' && !seat.hasPower) return false;
      if (q) {
        return (
          seat.id.toLowerCase().includes(q) ||
          seat.zone.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [locationSeats, seatFilter, seatSearch]);

  // Group filtered seats by row
  const groupedRows = useMemo(() => {
    const map = new Map<string, { zone: string; seats: Seat[] }>();
    for (const seat of filteredSeats) {
      const existing = map.get(seat.row);
      if (existing) {
        existing.seats.push(seat);
      } else {
        map.set(seat.row, { zone: seat.zone, seats: [seat] });
      }
    }
    return Array.from(map.entries());
  }, [filteredSeats]);

  const activeSeat = useMemo(() => {
    if (selectedSeatId) {
      const found = locationSeats.find(
        (s) => s.id.toUpperCase() === selectedSeatId.toUpperCase()
      );
      if (found) return found;
    }
    return locationSeats[0] ?? null;
  }, [locationSeats, selectedSeatId]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Top breadcrumb & location switcher */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Campus Overview</span>
          </button>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {location.name} Seat Map
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {location.floor} · {location.environment} · {location.hours}
          </p>
        </div>

        {/* Location switcher */}
        <div
          role="tablist"
          aria-label="Campus locations"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/80 p-1"
        >
          {CAMPUS_LOCATIONS.map((loc) => {
            const active = loc.id === location.id;
            return (
              <button
                key={loc.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  onSelectLocation(loc.id);
                  setSeatFilter('all');
                  setSeatSearch('');
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {loc.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary metrics strip */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">Total Seats</p>
          <p className="mt-1 font-display text-xl font-bold text-slate-900 tabular-nums">
            {stats.total}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">Available</p>
          <p className="mt-1 font-display text-xl font-bold text-emerald-700 tabular-nums">
            {stats.available}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">Occupied</p>
          <p className="mt-1 font-display text-xl font-bold text-red-700 tabular-nums">
            {stats.occupied}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">Occupancy Rate</p>
          <p className="mt-1 font-display text-xl font-bold text-blue-700 tabular-nums">
            {stats.occupancyPercentage}%
          </p>
        </div>
      </div>

      {/* Main 2-column workspace: Seat grid + Detail panel */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Seat Grid */}
        <div className="lg:col-span-7 xl:col-span-8">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            {/* Legend & filter controls */}
            <div className="flex flex-col gap-4 border-b border-slate-100 pb-4">
              <Legend />

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/80 p-1">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'available', label: 'Available' },
                      { id: 'occupied', label: 'Occupied' },
                      { id: 'unknown', label: 'Unknown' },
                      { id: 'power', label: 'Power' },
                    ] as { id: SeatFilter; label: string }[]
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSeatFilter(f.id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                        seatFilter === f.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={seatSearch}
                    onChange={(e) => setSeatSearch(e.target.value)}
                    placeholder="Filter seat ID or zone..."
                    aria-label="Filter seats in this location"
                    className="w-full rounded-lg border border-slate-200 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none sm:w-48"
                  />
                </div>
              </div>
            </div>

            {/* Grouped Seat Grid */}
            {groupedRows.length === 0 ? (
              <div className="py-12 text-center">
                <p className="font-display text-sm font-semibold text-slate-900">
                  No seats match that filter
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Reset the seat filter to see the full {location.name} layout.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSeatFilter('all');
                    setSeatSearch('');
                  }}
                  className="mt-3 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Show all seats
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-6">
                {groupedRows.map(([rowKey, group]) => (
                  <div key={rowKey}>
                    <div className="mb-2.5 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">
                        Row {rowKey} — {group.zone}
                      </span>
                      <span className="text-slate-500 tabular-nums">
                        {group.seats.filter((s) => s.status === 'available').length} of{' '}
                        {group.seats.length} available
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {group.seats.map((seat) => {
                        const isSelected = activeSeat?.id === seat.id;
                        const rating = getSeatRatingSummary(reviews, seat.id);

                        const cardColor =
                          seat.status === 'available'
                            ? 'border-emerald-300 bg-emerald-50/70 hover:bg-emerald-50 text-emerald-950'
                            : seat.status === 'occupied'
                            ? 'border-red-300 bg-red-50/70 hover:bg-red-50 text-red-950'
                            : 'border-slate-300 bg-slate-100/80 hover:bg-slate-100 text-slate-800';

                        const badgeBg =
                          seat.status === 'available'
                            ? 'bg-emerald-600 text-white'
                            : seat.status === 'occupied'
                            ? 'bg-red-600 text-white'
                            : 'bg-slate-500 text-white';

                        return (
                          <button
                            key={seat.id}
                            type="button"
                            onClick={() => onSelectSeat(seat.id)}
                            aria-pressed={isSelected}
                            className={`flex flex-col justify-between rounded-lg border p-3 text-left transition-all ${cardColor} ${
                              isSelected
                                ? 'ring-2 ring-blue-600 ring-offset-1'
                                : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-bold tracking-tight">
                                {seat.id}
                              </span>
                              <span
                                className={`inline-flex h-5 w-5 items-center justify-center rounded ${badgeBg}`}
                                title={getStatusLabel(seat.status)}
                              >
                                {seat.status === 'available' && (
                                  <Check className="h-3 w-3" strokeWidth={3} />
                                )}
                                {seat.status === 'occupied' && (
                                  <X className="h-3 w-3" strokeWidth={3} />
                                )}
                                {seat.status === 'unknown' && (
                                  <HelpCircle className="h-3 w-3" strokeWidth={2.5} />
                                )}
                              </span>
                            </div>

                            <div className="mt-2.5 flex items-center justify-between gap-1 text-[11px]">
                              <span className="font-medium">
                                {getStatusLabel(seat.status)}
                              </span>
                              <div className="flex items-center gap-1.5 text-slate-600 tabular-nums">
                                {seat.hasPower && (
                                  <span title="Power outlet available">
                                    <Zap className="h-3 w-3 text-slate-600" />
                                  </span>
                                )}
                                {rating.count > 0 && (
                                  <span className="inline-flex items-center gap-0.5 font-medium">
                                    <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                                    {rating.overall.toFixed(1)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Selected Seat Details, Crowdsourced Reporting & Reviews */}
        <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20">
          {activeSeat ? (
            <SeatPanel
              seat={activeSeat}
              reviews={reviews}
              onUpdateSeatStatus={onUpdateSeatStatus}
              onAddReview={onAddReview}
              onOpenQRPage={onOpenQRPage}
            />
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
              Select a seat from the grid to inspect its status, report availability, or leave a review.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
