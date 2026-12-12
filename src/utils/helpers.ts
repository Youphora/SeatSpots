import {
  LocationId,
  LocationStats,
  Seat,
  SeatRatingSummary,
  SeatReview,
} from '../types';

export function computeLocationStats(seats: Seat[], locationId?: LocationId): LocationStats {
  const filtered = locationId ? seats.filter((s) => s.locationId === locationId) : seats;
  const total = filtered.length;
  const available = filtered.filter((s) => s.status === 'available').length;
  const occupied = filtered.filter((s) => s.status === 'occupied').length;
  const unknown = filtered.filter((s) => s.status === 'unknown').length;
  const occupancyPercentage = total > 0 ? Math.round((occupied / total) * 100) : 0;
  const powerSeats = filtered.filter((s) => s.hasPower).length;
  const lastUpdated =
    filtered.length > 0 ? Math.max(...filtered.map((s) => s.lastUpdated)) : Date.now();

  return {
    total,
    available,
    occupied,
    unknown,
    occupancyPercentage,
    powerSeats,
    lastUpdated,
  };
}

export function getSeatRatingSummary(reviews: SeatReview[], seatId: string): SeatRatingSummary {
  const seatReviews = reviews.filter(
    (r) => r.seatId.toUpperCase() === seatId.toUpperCase()
  );

  if (seatReviews.length === 0) {
    return {
      overall: 0,
      comfort: 0,
      cleanliness: 0,
      charging: 0,
      count: 0,
    };
  }

  const totals = seatReviews.reduce(
    (acc, r) => {
      acc.comfort += r.comfort;
      acc.cleanliness += r.cleanliness;
      acc.charging += r.charging;
      return acc;
    },
    { comfort: 0, cleanliness: 0, charging: 0 }
  );

  const count = seatReviews.length;
  const comfort = Number((totals.comfort / count).toFixed(1));
  const cleanliness = Number((totals.cleanliness / count).toFixed(1));
  const charging = Number((totals.charging / count).toFixed(1));
  const overall = Number(((comfort + cleanliness + charging) / 3).toFixed(1));

  return {
    overall,
    comfort,
    cleanliness,
    charging,
    count,
  };
}

export function findSeatById(seats: Seat[], rawId: string): Seat | undefined {
  const normalized = rawId.trim().replace(/^SEATSPOT:/i, '').toUpperCase();
  if (!normalized) return undefined;
  return seats.find((seat) => seat.id.toUpperCase() === normalized);
}

export function formatRelativeTime(timestamp: number): string {
  const diffMs = Math.max(0, Date.now() - timestamp);
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 45) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export function formatExactTime(timestamp: number): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    month: 'short',
    day: 'numeric',
  }).format(new Date(timestamp));
}

export function getStatusLabel(status: Seat['status']): string {
  if (status === 'available') return 'Available';
  if (status === 'occupied') return 'Occupied';
  return 'Unknown';
}
