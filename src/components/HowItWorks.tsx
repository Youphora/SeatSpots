import { ArrowRight, Camera, QrCode, Star, Users } from 'lucide-react';
import { AppPage } from '../types';

interface HowItWorksProps {
  onNavigate: (page: AppPage) => void;
}

export default function HowItWorks({ onNavigate }: HowItWorksProps) {
  const concepts = [
    {
      step: '01',
      title: 'QR-Code Seat Reporting',
      icon: QrCode,
      description:
        'Every seat carries a unique ID (such as LIB-A1 or CAF-C4) encoded into a QR code. Students scan the code with their phone camera—or enter the seat ID manually—to mark a seat Available or Occupied in seconds.',
      actionLabel: 'Open QR Reporter',
      page: 'qr-report' as AppPage,
    },
    {
      step: '02',
      title: 'Crowdsourced Availability Updates',
      icon: Users,
      description:
        'When sitting down or packing up, students can tap any seat on the interactive campus grid to update its status immediately. Each update records the reporting method and timestamp in localStorage and refreshes dashboard totals.',
      actionLabel: 'Browse Seat Maps',
      page: 'location' as AppPage,
    },
    {
      step: '03',
      title: 'Simulated AI Occupancy Detection',
      icon: Camera,
      description:
        'In spaces where manual reporting is sparse, overhead camera analytics can estimate desk occupancy using bounding boxes. SeatSpot includes a frontend simulation demonstrating how vacant and occupied detections with confidence scores map onto the dashboard.',
      actionLabel: 'View AI Detection Demo',
      page: 'ai-detection' as AppPage,
    },
    {
      step: '04',
      title: 'Student Seat Ratings & Reviews',
      icon: Star,
      description:
        'Availability is only half the decision. Students rate seats from 1 to 5 on Comfort, Cleanliness, and Charging availability, helping others pick quiet outlets or comfortable booths before walking across campus.',
      actionLabel: 'Inspect Rated Seats',
      page: 'location' as AppPage,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-blue-600">Design-Lab Concepts</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          How SeatSpot Works
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          SeatSpot combines four lightweight software concepts—without physical pressure sensors or hardware lock-in—to help students find open seats across campus.
        </p>
      </div>

      {/* 4 Concept Cards */}
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        {concepts.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.step}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-blue-600">
                    {item.step}.
                  </span>
                  <Icon className="h-5 w-5 text-slate-500" />
                </div>
                <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => onNavigate(item.page)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  <span>{item.actionLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Transparency: Live Frontend vs Simulated Demo */}
      <section className="mt-10 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="font-display text-lg font-bold text-slate-900">
          What Is Live vs. Simulated
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          SeatSpot runs completely in the browser with no backend server or paid APIs.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold text-emerald-800">
              Live Frontend Features
            </h3>
            <ul className="mt-2.5 space-y-2 text-sm text-slate-600">
              <li>
                • Real-time recalculation of campus totals, location cards, and occupancy percentages.
              </li>
              <li>
                • Interactive seat grids with Available, Occupied, and Unknown states plus search and filtering.
              </li>
              <li>
                • Client-side QR code generation (`qrcode`) and browser camera scanning via `BarcodeDetector`, with manual seat-ID fallback.
              </li>
              <li>
                • Persistent seat statuses, reporting methods, timestamps, and validated ratings saved in `localStorage`.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-amber-800">
              Simulated Demonstrations
            </h3>
            <ul className="mt-2.5 space-y-2 text-sm text-slate-600">
              <li>
                • Initial seat statuses, timestamps, and starter reviews are pre-populated campus sample data.
              </li>
              <li>
                • The AI Occupancy Detection feed is an architectural simulation drawing bounding boxes with ~8% synthetic variance and randomized confidence (78–99%).
              </li>
              <li>
                • Seat QR codes are generated live on screen for previewing and testing rather than printed on physical campus desks.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
