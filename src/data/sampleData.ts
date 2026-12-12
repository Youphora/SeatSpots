import { CampusLocation, Seat, SeatReview } from '../types';

export const CAMPUS_LOCATIONS: CampusLocation[] = [
  {
    id: 'library',
    name: 'Library',
    shortDescription: 'Quiet individual study carrels, window desks, and research bays.',
    floor: 'Floor 2, North Wing',
    environment: 'Quiet Study',
    hours: '07:00 – 23:30',
    cameraLabel: 'CAM-01 · Main Reading Room',
  },
  {
    id: 'cafeteria',
    name: 'Cafeteria',
    shortDescription: 'High-top counters, four-seat dining tables, and patio-adjacent booths.',
    floor: 'Ground Floor, Central Atrium',
    environment: 'Social Dining',
    hours: '07:30 – 21:00',
    cameraLabel: 'CAM-02 · Dining Hall East',
  },
  {
    id: 'auditorium',
    name: 'Auditorium',
    shortDescription: 'Tiered lecture seating with fold-down writing tablets and aisle power.',
    floor: 'Floor 1, West Pavilion',
    environment: 'Lecture Hall',
    hours: '08:00 – 20:00',
    cameraLabel: 'CAM-03 · Lecture Tier Overview',
  },
  {
    id: 'common-area',
    name: 'Common Area',
    shortDescription: 'Group project benches, lounge chairs, and laptop charging bars.',
    floor: 'Floor 1, Student Hub',
    environment: 'Collaborative',
    hours: '24 Hours (ID Access)',
    cameraLabel: 'CAM-04 · Student Hub Lounge',
  },
];

function minutesAgo(mins: number): number {
  return Date.now() - mins * 60 * 1000;
}

export function createSampleSeats(): Seat[] {
  const librarySeats: Seat[] = [
    // Row A - Window Desks
    { id: 'LIB-A1', locationId: 'library', row: 'A', zone: 'Window Carrels', status: 'available', hasPower: true, lastUpdated: minutesAgo(4), reportMethod: 'QR Scan', lastReporter: 'Student #412' },
    { id: 'LIB-A2', locationId: 'library', row: 'A', zone: 'Window Carrels', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(7), reportMethod: 'Crowdsourced' },
    { id: 'LIB-A3', locationId: 'library', row: 'A', zone: 'Window Carrels', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(12), reportMethod: 'AI Detection (Simulated)' },
    { id: 'LIB-A4', locationId: 'library', row: 'A', zone: 'Window Carrels', status: 'available', hasPower: true, lastUpdated: minutesAgo(2), reportMethod: 'QR Scan' },
    { id: 'LIB-A5', locationId: 'library', row: 'A', zone: 'Window Carrels', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(18), reportMethod: 'Crowdsourced' },
    { id: 'LIB-A6', locationId: 'library', row: 'A', zone: 'Window Carrels', status: 'available', hasPower: true, lastUpdated: minutesAgo(6), reportMethod: 'Crowdsourced' },
    // Row B - Quiet Reading Tables
    { id: 'LIB-B1', locationId: 'library', row: 'B', zone: 'Quiet Tables', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(14), reportMethod: 'AI Detection (Simulated)' },
    { id: 'LIB-B2', locationId: 'library', row: 'B', zone: 'Quiet Tables', status: 'available', hasPower: true, lastUpdated: minutesAgo(9), reportMethod: 'QR Scan' },
    { id: 'LIB-B3', locationId: 'library', row: 'B', zone: 'Quiet Tables', status: 'occupied', hasPower: false, lastUpdated: minutesAgo(22), reportMethod: 'Crowdsourced' },
    { id: 'LIB-B4', locationId: 'library', row: 'B', zone: 'Quiet Tables', status: 'unknown', hasPower: false, lastUpdated: minutesAgo(95), reportMethod: 'Initial Sample' },
    { id: 'LIB-B5', locationId: 'library', row: 'B', zone: 'Quiet Tables', status: 'available', hasPower: true, lastUpdated: minutesAgo(5), reportMethod: 'Manual Entry' },
    { id: 'LIB-B6', locationId: 'library', row: 'B', zone: 'Quiet Tables', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(11), reportMethod: 'Crowdsourced' },
    // Row C - Reference Stacks
    { id: 'LIB-C1', locationId: 'library', row: 'C', zone: 'Reference Bay', status: 'available', hasPower: false, lastUpdated: minutesAgo(16), reportMethod: 'Crowdsourced' },
    { id: 'LIB-C2', locationId: 'library', row: 'C', zone: 'Reference Bay', status: 'available', hasPower: false, lastUpdated: minutesAgo(19), reportMethod: 'AI Detection (Simulated)' },
    { id: 'LIB-C3', locationId: 'library', row: 'C', zone: 'Reference Bay', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(8), reportMethod: 'QR Scan' },
    { id: 'LIB-C4', locationId: 'library', row: 'C', zone: 'Reference Bay', status: 'available', hasPower: true, lastUpdated: minutesAgo(3), reportMethod: 'QR Scan' },
    { id: 'LIB-C5', locationId: 'library', row: 'C', zone: 'Reference Bay', status: 'unknown', hasPower: false, lastUpdated: minutesAgo(120), reportMethod: 'Initial Sample' },
    { id: 'LIB-C6', locationId: 'library', row: 'C', zone: 'Reference Bay', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(25), reportMethod: 'Crowdsourced' },
    // Row D - Silent Focus Pods
    { id: 'LIB-D1', locationId: 'library', row: 'D', zone: 'Silent Pods', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(10), reportMethod: 'QR Scan' },
    { id: 'LIB-D2', locationId: 'library', row: 'D', zone: 'Silent Pods', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(15), reportMethod: 'AI Detection (Simulated)' },
    { id: 'LIB-D3', locationId: 'library', row: 'D', zone: 'Silent Pods', status: 'available', hasPower: true, lastUpdated: minutesAgo(1), reportMethod: 'Crowdsourced' },
    { id: 'LIB-D4', locationId: 'library', row: 'D', zone: 'Silent Pods', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(27), reportMethod: 'Crowdsourced' },
    { id: 'LIB-D5', locationId: 'library', row: 'D', zone: 'Silent Pods', status: 'available', hasPower: true, lastUpdated: minutesAgo(13), reportMethod: 'Manual Entry' },
    { id: 'LIB-D6', locationId: 'library', row: 'D', zone: 'Silent Pods', status: 'available', hasPower: true, lastUpdated: minutesAgo(4), reportMethod: 'QR Scan' },
  ];

  const cafeteriaSeats: Seat[] = [
    { id: 'CAF-A1', locationId: 'cafeteria', row: 'A', zone: 'Counter Bar', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(3), reportMethod: 'Crowdsourced' },
    { id: 'CAF-A2', locationId: 'cafeteria', row: 'A', zone: 'Counter Bar', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(6), reportMethod: 'AI Detection (Simulated)' },
    { id: 'CAF-A3', locationId: 'cafeteria', row: 'A', zone: 'Counter Bar', status: 'available', hasPower: true, lastUpdated: minutesAgo(5), reportMethod: 'QR Scan' },
    { id: 'CAF-A4', locationId: 'cafeteria', row: 'A', zone: 'Counter Bar', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(9), reportMethod: 'Crowdsourced' },
    { id: 'CAF-A5', locationId: 'cafeteria', row: 'A', zone: 'Counter Bar', status: 'occupied', hasPower: false, lastUpdated: minutesAgo(12), reportMethod: 'AI Detection (Simulated)' },

    { id: 'CAF-B1', locationId: 'cafeteria', row: 'B', zone: 'Center Tables', status: 'occupied', hasPower: false, lastUpdated: minutesAgo(8), reportMethod: 'Crowdsourced' },
    { id: 'CAF-B2', locationId: 'cafeteria', row: 'B', zone: 'Center Tables', status: 'occupied', hasPower: false, lastUpdated: minutesAgo(8), reportMethod: 'Crowdsourced' },
    { id: 'CAF-B3', locationId: 'cafeteria', row: 'B', zone: 'Center Tables', status: 'available', hasPower: false, lastUpdated: minutesAgo(4), reportMethod: 'QR Scan' },
    { id: 'CAF-B4', locationId: 'cafeteria', row: 'B', zone: 'Center Tables', status: 'occupied', hasPower: false, lastUpdated: minutesAgo(17), reportMethod: 'AI Detection (Simulated)' },
    { id: 'CAF-B5', locationId: 'cafeteria', row: 'B', zone: 'Center Tables', status: 'unknown', hasPower: false, lastUpdated: minutesAgo(80), reportMethod: 'Initial Sample' },

    { id: 'CAF-C1', locationId: 'cafeteria', row: 'C', zone: 'Booth Seating', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(14), reportMethod: 'QR Scan' },
    { id: 'CAF-C2', locationId: 'cafeteria', row: 'C', zone: 'Booth Seating', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(11), reportMethod: 'Crowdsourced' },
    { id: 'CAF-C3', locationId: 'cafeteria', row: 'C', zone: 'Booth Seating', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(20), reportMethod: 'AI Detection (Simulated)' },
    { id: 'CAF-C4', locationId: 'cafeteria', row: 'C', zone: 'Booth Seating', status: 'available', hasPower: true, lastUpdated: minutesAgo(2), reportMethod: 'Crowdsourced' },
    { id: 'CAF-C5', locationId: 'cafeteria', row: 'C', zone: 'Booth Seating', status: 'occupied', hasPower: false, lastUpdated: minutesAgo(15), reportMethod: 'Crowdsourced' },

    { id: 'CAF-D1', locationId: 'cafeteria', row: 'D', zone: 'Atrium Patio', status: 'available', hasPower: false, lastUpdated: minutesAgo(7), reportMethod: 'Manual Entry' },
    { id: 'CAF-D2', locationId: 'cafeteria', row: 'D', zone: 'Atrium Patio', status: 'available', hasPower: false, lastUpdated: minutesAgo(10), reportMethod: 'Crowdsourced' },
    { id: 'CAF-D3', locationId: 'cafeteria', row: 'D', zone: 'Atrium Patio', status: 'unknown', hasPower: false, lastUpdated: minutesAgo(110), reportMethod: 'Initial Sample' },
    { id: 'CAF-D4', locationId: 'cafeteria', row: 'D', zone: 'Atrium Patio', status: 'occupied', hasPower: false, lastUpdated: minutesAgo(21), reportMethod: 'AI Detection (Simulated)' },
    { id: 'CAF-D5', locationId: 'cafeteria', row: 'D', zone: 'Atrium Patio', status: 'available', hasPower: false, lastUpdated: minutesAgo(6), reportMethod: 'QR Scan' },
  ];

  const auditoriumSeats: Seat[] = [
    { id: 'AUD-A1', locationId: 'auditorium', row: 'A', zone: 'Front Tier', status: 'available', hasPower: true, lastUpdated: minutesAgo(12), reportMethod: 'AI Detection (Simulated)' },
    { id: 'AUD-A2', locationId: 'auditorium', row: 'A', zone: 'Front Tier', status: 'available', hasPower: true, lastUpdated: minutesAgo(15), reportMethod: 'Crowdsourced' },
    { id: 'AUD-A3', locationId: 'auditorium', row: 'A', zone: 'Front Tier', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(9), reportMethod: 'QR Scan' },
    { id: 'AUD-A4', locationId: 'auditorium', row: 'A', zone: 'Front Tier', status: 'available', hasPower: false, lastUpdated: minutesAgo(23), reportMethod: 'Initial Sample' },
    { id: 'AUD-A5', locationId: 'auditorium', row: 'A', zone: 'Front Tier', status: 'available', hasPower: false, lastUpdated: minutesAgo(19), reportMethod: 'AI Detection (Simulated)' },
    { id: 'AUD-A6', locationId: 'auditorium', row: 'A', zone: 'Front Tier', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(5), reportMethod: 'Crowdsourced' },

    { id: 'AUD-B1', locationId: 'auditorium', row: 'B', zone: 'Middle Tier', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(18), reportMethod: 'Crowdsourced' },
    { id: 'AUD-B2', locationId: 'auditorium', row: 'B', zone: 'Middle Tier', status: 'available', hasPower: false, lastUpdated: minutesAgo(11), reportMethod: 'QR Scan' },
    { id: 'AUD-B3', locationId: 'auditorium', row: 'B', zone: 'Middle Tier', status: 'available', hasPower: false, lastUpdated: minutesAgo(29), reportMethod: 'AI Detection (Simulated)' },
    { id: 'AUD-B4', locationId: 'auditorium', row: 'B', zone: 'Middle Tier', status: 'occupied', hasPower: false, lastUpdated: minutesAgo(14), reportMethod: 'Crowdsourced' },
    { id: 'AUD-B5', locationId: 'auditorium', row: 'B', zone: 'Middle Tier', status: 'available', hasPower: false, lastUpdated: minutesAgo(8), reportMethod: 'Manual Entry' },
    { id: 'AUD-B6', locationId: 'auditorium', row: 'B', zone: 'Middle Tier', status: 'unknown', hasPower: true, lastUpdated: minutesAgo(140), reportMethod: 'Initial Sample' },

    { id: 'AUD-C1', locationId: 'auditorium', row: 'C', zone: 'Upper Tier', status: 'available', hasPower: true, lastUpdated: minutesAgo(7), reportMethod: 'QR Scan' },
    { id: 'AUD-C2', locationId: 'auditorium', row: 'C', zone: 'Upper Tier', status: 'available', hasPower: false, lastUpdated: minutesAgo(22), reportMethod: 'AI Detection (Simulated)' },
    { id: 'AUD-C3', locationId: 'auditorium', row: 'C', zone: 'Upper Tier', status: 'unknown', hasPower: false, lastUpdated: minutesAgo(155), reportMethod: 'Initial Sample' },
    { id: 'AUD-C4', locationId: 'auditorium', row: 'C', zone: 'Upper Tier', status: 'available', hasPower: false, lastUpdated: minutesAgo(10), reportMethod: 'Crowdsourced' },
    { id: 'AUD-C5', locationId: 'auditorium', row: 'C', zone: 'Upper Tier', status: 'available', hasPower: false, lastUpdated: minutesAgo(17), reportMethod: 'AI Detection (Simulated)' },
    { id: 'AUD-C6', locationId: 'auditorium', row: 'C', zone: 'Upper Tier', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(4), reportMethod: 'QR Scan' },

    { id: 'AUD-D1', locationId: 'auditorium', row: 'D', zone: 'Back Aisle', status: 'available', hasPower: true, lastUpdated: minutesAgo(3), reportMethod: 'Crowdsourced' },
    { id: 'AUD-D2', locationId: 'auditorium', row: 'D', zone: 'Back Aisle', status: 'available', hasPower: true, lastUpdated: minutesAgo(16), reportMethod: 'Crowdsourced' },
    { id: 'AUD-D3', locationId: 'auditorium', row: 'D', zone: 'Back Aisle', status: 'unknown', hasPower: false, lastUpdated: minutesAgo(190), reportMethod: 'Initial Sample' },
    { id: 'AUD-D4', locationId: 'auditorium', row: 'D', zone: 'Back Aisle', status: 'available', hasPower: false, lastUpdated: minutesAgo(13), reportMethod: 'AI Detection (Simulated)' },
    { id: 'AUD-D5', locationId: 'auditorium', row: 'D', zone: 'Back Aisle', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(9), reportMethod: 'QR Scan' },
    { id: 'AUD-D6', locationId: 'auditorium', row: 'D', zone: 'Back Aisle', status: 'available', hasPower: true, lastUpdated: minutesAgo(6), reportMethod: 'Crowdsourced' },
  ];

  const commonAreaSeats: Seat[] = [
    { id: 'COM-A1', locationId: 'common-area', row: 'A', zone: 'Charging Bar', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(2), reportMethod: 'QR Scan' },
    { id: 'COM-A2', locationId: 'common-area', row: 'A', zone: 'Charging Bar', status: 'available', hasPower: true, lastUpdated: minutesAgo(4), reportMethod: 'Crowdsourced' },
    { id: 'COM-A3', locationId: 'common-area', row: 'A', zone: 'Charging Bar', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(11), reportMethod: 'AI Detection (Simulated)' },
    { id: 'COM-A4', locationId: 'common-area', row: 'A', zone: 'Charging Bar', status: 'available', hasPower: true, lastUpdated: minutesAgo(5), reportMethod: 'QR Scan' },
    { id: 'COM-A5', locationId: 'common-area', row: 'A', zone: 'Charging Bar', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(14), reportMethod: 'Crowdsourced' },
    { id: 'COM-A6', locationId: 'common-area', row: 'A', zone: 'Charging Bar', status: 'available', hasPower: true, lastUpdated: minutesAgo(8), reportMethod: 'Manual Entry' },

    { id: 'COM-B1', locationId: 'common-area', row: 'B', zone: 'Project Benches', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(16), reportMethod: 'Crowdsourced' },
    { id: 'COM-B2', locationId: 'common-area', row: 'B', zone: 'Project Benches', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(16), reportMethod: 'Crowdsourced' },
    { id: 'COM-B3', locationId: 'common-area', row: 'B', zone: 'Project Benches', status: 'available', hasPower: true, lastUpdated: minutesAgo(7), reportMethod: 'AI Detection (Simulated)' },
    { id: 'COM-B4', locationId: 'common-area', row: 'B', zone: 'Project Benches', status: 'unknown', hasPower: false, lastUpdated: minutesAgo(105), reportMethod: 'Initial Sample' },
    { id: 'COM-B5', locationId: 'common-area', row: 'B', zone: 'Project Benches', status: 'available', hasPower: true, lastUpdated: minutesAgo(3), reportMethod: 'QR Scan' },
    { id: 'COM-B6', locationId: 'common-area', row: 'B', zone: 'Project Benches', status: 'occupied', hasPower: true, lastUpdated: minutesAgo(19), reportMethod: 'Crowdsourced' },

    { id: 'COM-C1', locationId: 'common-area', row: 'C', zone: 'Lounge Sofas', status: 'available', hasPower: false, lastUpdated: minutesAgo(9), reportMethod: 'AI Detection (Simulated)' },
    { id: 'COM-C2', locationId: 'common-area', row: 'C', zone: 'Lounge Sofas', status: 'occupied', hasPower: false, lastUpdated: minutesAgo(21), reportMethod: 'Crowdsourced' },
    { id: 'COM-C3', locationId: 'common-area', row: 'C', zone: 'Lounge Sofas', status: 'available', hasPower: true, lastUpdated: minutesAgo(6), reportMethod: 'QR Scan' },
    { id: 'COM-C4', locationId: 'common-area', row: 'C', zone: 'Lounge Sofas', status: 'unknown', hasPower: false, lastUpdated: minutesAgo(130), reportMethod: 'Initial Sample' },
    { id: 'COM-C5', locationId: 'common-area', row: 'C', zone: 'Lounge Sofas', status: 'available', hasPower: true, lastUpdated: minutesAgo(12), reportMethod: 'Crowdsourced' },
    { id: 'COM-C6', locationId: 'common-area', row: 'C', zone: 'Lounge Sofas', status: 'occupied', hasPower: false, lastUpdated: minutesAgo(15), reportMethod: 'AI Detection (Simulated)' },
  ];

  return [...librarySeats, ...cafeteriaSeats, ...auditoriumSeats, ...commonAreaSeats];
}

export function createSampleReviews(): SeatReview[] {
  return [
    {
      id: 'rev-1',
      seatId: 'LIB-A1',
      author: 'Maya Lin',
      comfort: 5,
      cleanliness: 5,
      charging: 5,
      comment: 'Great natural light by the north window, dual outlets under the desk, and minimal foot traffic.',
      createdAt: minutesAgo(45),
    },
    {
      id: 'rev-2',
      seatId: 'LIB-A1',
      author: 'Arjun Patel',
      comfort: 4,
      cleanliness: 5,
      charging: 5,
      comment: 'Chair lumbar support is solid for 3-hour study blocks. Wi-Fi signal is strong here.',
      createdAt: minutesAgo(210),
    },
    {
      id: 'rev-3',
      seatId: 'LIB-D3',
      author: 'Hannah Kim',
      comfort: 5,
      cleanliness: 4,
      charging: 5,
      comment: 'Acoustic partition blocks hallway noise well. USB-C and standard 3-pin socket both work.',
      createdAt: minutesAgo(95),
    },
    {
      id: 'rev-4',
      seatId: 'CAF-A3',
      author: 'Daniel Okafor',
      comfort: 4,
      cleanliness: 4,
      charging: 5,
      comment: 'Convenient counter spot for grabbing lunch between lectures while topping up laptop battery.',
      createdAt: minutesAgo(130),
    },
    {
      id: 'rev-5',
      seatId: 'CAF-C4',
      author: 'Sofia Alvarez',
      comfort: 5,
      cleanliness: 3,
      charging: 4,
      comment: 'Padded booth is comfortable for group review, though tables can use a quick wipe after noon rush.',
      createdAt: minutesAgo(65),
    },
    {
      id: 'rev-6',
      seatId: 'AUD-A1',
      author: 'Ethan Brooks',
      comfort: 4,
      cleanliness: 5,
      charging: 4,
      comment: 'Clear view of the projector screen and one of the few front-row seats with an aisle outlet.',
      createdAt: minutesAgo(180),
    },
    {
      id: 'rev-7',
      seatId: 'COM-A2',
      author: 'Priya Nair',
      comfort: 4,
      cleanliness: 5,
      charging: 5,
      comment: 'Fast charging strip right on the table edge. Ideal for 30-minute sprint work between labs.',
      createdAt: minutesAgo(50),
    },
    {
      id: 'rev-8',
      seatId: 'COM-B3',
      author: 'Lucas Meyer',
      comfort: 4,
      cleanliness: 4,
      charging: 4,
      comment: 'Wide bench with room for two laptops and a whiteboard behind us.',
      createdAt: minutesAgo(160),
    },
  ];
}
