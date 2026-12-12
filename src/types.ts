export type SeatStatus = 'available' | 'occupied' | 'unknown';

export type LocationId = 'library' | 'cafeteria' | 'auditorium' | 'common-area';

export type ReportMethod =
  | 'Crowdsourced'
  | 'QR Scan'
  | 'Manual Entry'
  | 'AI Detection (Simulated)'
  | 'Initial Sample';

export interface Seat {
  id: string;
  locationId: LocationId;
  row: string;
  zone: string;
  status: SeatStatus;
  hasPower: boolean;
  lastUpdated: number;
  reportMethod: ReportMethod;
  lastReporter?: string;
}

export interface SeatReview {
  id: string;
  seatId: string;
  author: string;
  comfort: number;
  cleanliness: number;
  charging: number;
  comment: string;
  createdAt: number;
}

export interface CampusLocation {
  id: LocationId;
  name: string;
  shortDescription: string;
  floor: string;
  environment: 'Quiet Study' | 'Social Dining' | 'Lecture Hall' | 'Collaborative';
  hours: string;
  cameraLabel: string;
}

export interface LocationStats {
  total: number;
  available: number;
  occupied: number;
  unknown: number;
  occupancyPercentage: number;
  powerSeats: number;
  lastUpdated: number;
}

export interface SeatRatingSummary {
  overall: number;
  comfort: number;
  cleanliness: number;
  charging: number;
  count: number;
}

export interface DetectionBox {
  seatId: string;
  detectedStatus: 'available' | 'occupied';
  confidence: number;
  matchesMap: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
}

export type AppPage = 'overview' | 'location' | 'qr-report' | 'ai-detection' | 'how-it-works';
