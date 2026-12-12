import { createSampleReviews, createSampleSeats } from '../data/sampleData';
import { Seat, SeatReview } from '../types';

const SEATS_STORAGE_KEY = 'seatspot_seats_v1';
const REVIEWS_STORAGE_KEY = 'seatspot_reviews_v1';

export function loadSeats(): Seat[] {
  try {
    const raw = localStorage.getItem(SEATS_STORAGE_KEY);
    if (!raw) {
      const initial = createSampleSeats();
      saveSeats(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const initial = createSampleSeats();
      saveSeats(initial);
      return initial;
    }
    return parsed;
  } catch {
    return createSampleSeats();
  }
}

export function saveSeats(seats: Seat[]): void {
  try {
    localStorage.setItem(SEATS_STORAGE_KEY, JSON.stringify(seats));
  } catch {
    // Ignore storage quota errors in private browsing modes
  }
}

export function loadReviews(): SeatReview[] {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) {
      const initial = createSampleReviews();
      saveReviews(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const initial = createSampleReviews();
      saveReviews(initial);
      return initial;
    }
    return parsed;
  } catch {
    return createSampleReviews();
  }
}

export function saveReviews(reviews: SeatReview[]): void {
  try {
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
  } catch {
    // Ignore storage quota errors in private browsing modes
  }
}

export function resetAllSampleData(): { seats: Seat[]; reviews: SeatReview[] } {
  const seats = createSampleSeats();
  const reviews = createSampleReviews();
  saveSeats(seats);
  saveReviews(reviews);
  return { seats, reviews };
}
