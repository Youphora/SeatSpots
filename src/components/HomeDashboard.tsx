import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Camera,
  QrCode,
  Search,
  Star,
  Zap,
} from 'lucide-react';
import { CAMPUS_LOCATIONS } from '../data/sampleData';
import { AppPage, LocationId, Seat, SeatReview } from '../types';
import {
  computeLocationStats,
  findSeatById,
  formatRelativeTime,
  getSeatRatingSummary,
  getStatusLabel,
} from '../utils/helpers';
import Stat from './Stat';

interface HomeDashboardProps {
  seats: Seat[];
  reviews: SeatReview[];
  onSelectLocation: (locationId: LocationId, seatId?: string) => void;
  onNavigate: (page: AppPage) => void;
}

type FilterMode = 'all' | 'high-availability' | 'quiet' | 'power';

export default function HomeDashboard({
  seats,
  reviews,
  onSelectLocation,
  onNavigate,
}: HomeDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');

  const campusStats = useMemo(() => computeLocationStats(seats), [seats]);

  const directSeatMatch = useMemo(
    () => findSeatById(seats, searchQuery),
    [seats, searchQuery]
  );

  const locationCards = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return CAMPUS_LOCATIONS.map((loc) => {
      const stats = computeLocationStats(seats, loc.id);
      const locSeats = seats.filter((s) => s.locationId === loc.id);
      const locReviews = reviews.filter((r) =>
        locSeats.some((s) => s.id === r.seatId)
      );
      return { location: loc, stats, locSeats, reviewCount: locReviews.length };
    })
      .filter(({ location, stats, locSeats }) => {
        if (filterMode === 'high-availability' && stats.available < 6) {
          return false;
        }
        if (
          filterMode === 'quiet' &&
          location.environment !== 'Quiet Study' &&
          location.environment !== 'Lecture Hall'
        ) {
          return false;
        }
        if (filterMode === 'power' && stats.powerSeats < 10) {
          return false;
        }

        if (!query) return true;

        const matchesLocation =
          location.name.toLowerCase().includes(query) ||
          location.shortDescription.toLowerCase().includes(query) ||
          location.environment.toLowerCase().includes(query) ||
          location.floor.toLowerCase().includes(query);

        const matchesSeat = locSeats.some(
          (s) =>
            s.id.toLowerCase().includes(query) ||
            s.zone.toLowerCase().includes(query)
        );

        return matchesLocation || matchesSeat;
      })
      .sort((a, b) => {
        if (filterMode === 'high-availability') {
          return b.stats.available - a.stats.available;
        }
        return 0;
      });
  }, [seats, reviews, searchQuery, filterMode]);

  const recentUpdates = useMemo(() => {
    return [...seats]
      .sort((a, b) => b.lastUpdated - a.lastUpdated)
      .slice(0, 5);
  }, [seats]);

  const topReviewedSeats = useMemo(() => {
    const rated = seats
      .map((seat) => ({
        seat,
        summary: getSeatRatingSummary(reviews, seat.id),
      }))
      .filter((item) => item.summary.count > 0)
      .sort((a, b) => b.summary.overall - a.summary.overall)
      .slice(0, 4);

    return rated;
  }, [seats, reviews]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Hero section */}
      <section className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-blue-600">
            Campus Seat Availability
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Find your spot. Skip the search.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Check live seat counts across the Library, Cafeteria, Auditorium, and Common Area before walking across campus. Report open seats by QR code or tap, inspect simulated camera detections, and read student ratings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onSelectLocation('library')}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <span>Browse Seat Maps</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('qr-report')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <QrCode className="h-4 w-4 text-blue-600" />
            <span>QR Report</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('ai-detection')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Camera className="h-4 w-4 text-slate-600" />
            <span>AI Detection Demo</span>
          </button>
        </div>
      </section>

      {/* Campus-wide KPI strip */}
      <section aria-label="Campus seat summary" className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat
          label="Total Campus Seats"
          value={campusStats.total}
          detail={`${campusStats.powerSeats} with power outlets`}
        />
        <Stat
          label="Available Seats"
          value={campusStats.available}
          detail="Ready to occupy now"
          tone="green"
        />
        <Stat
          label="Occupied Seats"
          value={campusStats.occupied}
          detail={`${campusStats.unknown} unknown status`}
          tone="red"
        />
        <Stat
          label="Campus Occupancy"
          value={`${campusStats.occupancyPercentage}%`}
          detail={`Updated ${formatRelativeTime(campusStats.lastUpdated)}`}
          tone="blue"
        />
      </section>

      {/* Search & Filter bar */}
      <section className="mt-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Campus Locations
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Select a location to open its interactive seat grid and report or review seats.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search location or seat ID (e.g. LIB-A1)"
                aria-label="Search locations or seat IDs"
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none sm:w-72"
              />
            </div>
          </div>
        </div>

        {/* Direct Seat ID quick jump */}
        {directSeatMatch && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm">
            <div className="flex flex-wrap items-center gap-2 text-slate-800">
              <span className="font-mono font-semibold text-blue-700">
                {directSeatMatch.id}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {CAMPUS_LOCATIONS.find((l) => l.id === directSeatMatch.locationId)?.name} ({directSeatMatch.zone})
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-semibold ${
                  directSeatMatch.status === 'available'
                    ? 'text-emerald-700'
                    : directSeatMatch.status === 'occupied'
                    ? 'text-red-700'
                    : 'text-slate-600'
                }`}
              >
                {getStatusLabel(directSeatMatch.status)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onSelectLocation(directSeatMatch.locationId, directSeatMatch.id)}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
            >
              <span>Inspect {directSeatMatch.id}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Segmented Filter Tabs */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter campus locations"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/80 p-1"
          >
            {(
              [
                { id: 'all', label: 'All Locations' },
                { id: 'high-availability', label: 'Most Available' },
                { id: 'quiet', label: 'Quiet Study' },
                { id: 'power', label: 'Plenty of Power' },
              ] as { id: FilterMode; label: string }[]
            ).map((tab) => {
              const active = filterMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMode(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Location cards grid */}
        {locationCards.length === 0 ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
            <p className="font-display text-base font-semibold text-slate-900">
              No campus locations match your current filter
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your search term or switching back to All Locations.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setFilterMode('all');
              }}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {locationCards.map(({ location, stats, reviewCount }) => {
              const availPct = stats.total > 0 ? (stats.available / stats.total) * 100 : 0;
              const occPct = stats.total > 0 ? (stats.occupied / stats.total) * 100 : 0;
              const unkPct = Math.max(0, 100 - availPct - occPct);

              return (
                <article
                  key={location.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-display text-xl font-bold text-slate-900">
                          {location.name}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {location.floor} · {location.environment} · {location.hours}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                          {stats.occupancyPercentage}%
                        </span>
                        <p className="text-xs text-slate-500">occupied</p>
                      </div>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {location.shortDescription}
                    </p>

                    {/* Proportional availability bar */}
                    <div className="mt-5">
                      <div
                        className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
                        role="img"
                        aria-label={`${stats.available} available, ${stats.occupied} occupied, ${stats.unknown} unknown`}
                      >
                        {availPct > 0 && (
                          <div
                            style={{ width: `${availPct}%` }}
                            className="bg-emerald-600"
                          />
                        )}
                        {occPct > 0 && (
                          <div
                            style={{ width: `${occPct}%` }}
                            className="bg-red-600"
                          />
                        )}
                        {unkPct > 0 && (
                          <div
                            style={{ width: `${unkPct}%` }}
                            className="bg-slate-400"
                          />
                        )}
                      </div>

                      <div className="mt-3 grid grid-cols-3 gap-3 border-t border-slate-100 pt-3 text-sm">
                        <div>
                          <p className="text-xs text-slate-500">Total Seats</p>
                          <p className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                            {stats.total}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Available</p>
                          <p className="mt-0.5 font-semibold text-emerald-700 tabular-nums">
                            {stats.available}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Occupied</p>
                          <p className="mt-0.5 font-semibold text-red-700 tabular-nums">
                            {stats.occupied}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                      <span>Updated {formatRelativeTime(stats.lastUpdated)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Zap className="h-3.5 w-3.5 text-slate-400" />
                        {stats.powerSeats} outlets
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{reviewCount} reviews</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectLocation(location.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>View Seats</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Activity & Highest Rated Seats */}
      <section className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Latest Seat Reports
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('qr-report')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Submit a report
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Most recent updates across all reporting methods.
          </p>

          <div className="mt-4 divide-y divide-slate-100">
            {recentUpdates.map((seat) => {
              const locName =
                CAMPUS_LOCATIONS.find((l) => l.id === seat.locationId)?.name ?? '';
              return (
                <div
                  key={seat.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onSelectLocation(seat.locationId, seat.id)}
                      className="font-mono text-xs font-semibold text-blue-600 hover:underline"
                    >
                      {seat.id}
                    </button>
                    <p className="truncate text-xs text-slate-500">
                      {locName} · {seat.reportMethod}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`text-xs font-semibold ${
                        seat.status === 'available'
                          ? 'text-emerald-700'
                          : seat.status === 'occupied'
                          ? 'text-red-700'
                          : 'text-slate-600'
                      }`}
                    >
                      {getStatusLabel(seat.status)}
                    </span>
                    <span className="w-16 text-right text-xs text-slate-400 tabular-nums">
                      {formatRelativeTime(seat.lastUpdated)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Top-Rated Campus Seats
            </h2>
            <button
              type="button"
              onClick={() => onSelectLocation('library', 'LIB-A1')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Rate a seat
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Ranked by comfort, cleanliness, and charging availability.
          </p>

          <div className="mt-4 divide-y divide-slate-100">
            {topReviewedSeats.map(({ seat, summary }) => {
              const locName =
                CAMPUS_LOCATIONS.find((l) => l.id === seat.locationId)?.name ?? '';
              return (
                <div
                  key={seat.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onSelectLocation(seat.locationId, seat.id)}
                      className="font-mono text-xs font-semibold text-blue-600 hover:underline"
                    >
                      {seat.id}
                    </button>
                    <p className="truncate text-xs text-slate-500">
                      {locName} · {seat.zone}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                      <span>{summary.overall.toFixed(1)}</span>
                      <span className="font-normal text-slate-400">
                        ({summary.count})
                      </span>
                    </div>
                    <span
                      className={`text-xs font-medium ${
                        seat.status === 'available'
                          ? 'text-emerald-700'
                          : seat.status === 'occupied'
                          ? 'text-red-700'
                          : 'text-slate-500'
                      }`}
                    >
                      {getStatusLabel(seat.status)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
