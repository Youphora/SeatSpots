import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  CheckCircle2,
  Clock,
  HelpCircle,
  QrCode,
  Star,
  X,
  Zap,
} from 'lucide-react';
import { CAMPUS_LOCATIONS } from '../data/sampleData';
import { ReportMethod, Seat, SeatReview, SeatStatus } from '../types';
import {
  formatExactTime,
  formatRelativeTime,
  getSeatRatingSummary,
  getStatusLabel,
} from '../utils/helpers';
import Stars from './Stars';

interface SeatPanelProps {
  seat: Seat;
  reviews: SeatReview[];
  onUpdateSeatStatus: (
    seatId: string,
    status: SeatStatus,
    method: ReportMethod,
    reporter?: string
  ) => void;
  onAddReview: (review: Omit<SeatReview, 'id' | 'createdAt'>) => void;
  onOpenQRPage: (seatId: string) => void;
  onClose?: () => void;
}

export default function SeatPanel({
  seat,
  reviews,
  onUpdateSeatStatus,
  onAddReview,
  onOpenQRPage,
  onClose,
}: SeatPanelProps) {
  const [reporterName, setReporterName] = useState('');
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [showQR, setShowQR] = useState(false);
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Review form state
  const [comfort, setComfort] = useState(0);
  const [cleanliness, setCleanliness] = useState(0);
  const [charging, setCharging] = useState(0);
  const [author, setAuthor] = useState('');
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState<string | null>(null);

  const location = CAMPUS_LOCATIONS.find((l) => l.id === seat.locationId);
  const seatReviews = reviews
    .filter((r) => r.seatId.toUpperCase() === seat.id.toUpperCase())
    .sort((a, b) => b.createdAt - a.createdAt);
  const ratingSummary = getSeatRatingSummary(reviews, seat.id);

  useEffect(() => {
    setStatusFeedback(null);
    setReviewError(null);
    setReviewSuccess(null);
  }, [seat.id]);

  useEffect(() => {
    if (showQR && qrCanvasRef.current) {
      QRCode.toCanvas(
        qrCanvasRef.current,
        `SEATSPOT:${seat.id}`,
        {
          width: 152,
          margin: 2,
          color: { dark: '#0f172a', light: '#ffffff' },
        },
        () => {}
      );
    }
  }, [showQR, seat.id]);

  const handleReportStatus = (nextStatus: SeatStatus) => {
    onUpdateSeatStatus(
      seat.id,
      nextStatus,
      'Crowdsourced',
      reporterName.trim() || undefined
    );
    setStatusFeedback(
      `${seat.id} updated to ${getStatusLabel(nextStatus)} via Crowdsourced report.`
    );
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);
    setReviewSuccess(null);

    if (comfort === 0 || cleanliness === 0 || charging === 0) {
      setReviewError(
        'Please select a 1–5 star score for Comfort, Cleanliness, and Charging.'
      );
      return;
    }

    if (comment.trim().length > 0 && comment.trim().length < 5) {
      setReviewError('If adding a comment, please write at least 5 characters.');
      return;
    }

    onAddReview({
      seatId: seat.id,
      author: author.trim() || 'Campus Student',
      comfort,
      cleanliness,
      charging,
      comment: comment.trim(),
    });

    setComfort(0);
    setCleanliness(0);
    setCharging(0);
    setAuthor('');
    setComment('');
    setReviewSuccess('Thank you — your seat rating has been saved.');
  };

  const statusStyles =
    seat.status === 'available'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : seat.status === 'occupied'
      ? 'border-red-200 bg-red-50 text-red-800'
      : 'border-slate-200 bg-slate-100 text-slate-700';

  return (
    <aside
      aria-label={`Details for seat ${seat.id}`}
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {location?.name} · {seat.zone}
          </p>
          <div className="mt-1 flex items-center gap-2.5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 font-mono">
              {seat.id}
            </h2>
            <span
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold ${statusStyles}`}
            >
              {seat.status === 'available' && <Check className="h-3.5 w-3.5" />}
              {seat.status === 'occupied' && <X className="h-3.5 w-3.5" />}
              {seat.status === 'unknown' && <HelpCircle className="h-3.5 w-3.5" />}
              {getStatusLabel(seat.status)}
            </span>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close seat panel"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Metadata */}
      <div className="mt-4 space-y-2 text-xs text-slate-600">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            Last updated
          </span>
          <span className="font-medium text-slate-800 tabular-nums">
            {formatRelativeTime(seat.lastUpdated)} ({formatExactTime(seat.lastUpdated)})
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500">Reporting method</span>
          <span className="font-medium text-slate-800">{seat.reportMethod}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-slate-500">
            <Zap className="h-3.5 w-3.5" />
            Power outlet
          </span>
          <span className="font-medium text-slate-800">
            {seat.hasPower ? 'Available at desk' : 'No outlet'}
          </span>
        </div>
      </div>

      {/* Crowdsourced Reporting */}
      <div className="mt-5 border-t border-slate-100 pt-4">
        <h3 className="text-sm font-semibold text-slate-900">
          Report Seat Status
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Update this seat in real time for other students.
        </p>

        <input
          type="text"
          value={reporterName}
          onChange={(e) => setReporterName(e.target.value)}
          placeholder="Your name or initials (optional)"
          aria-label="Reporter name optional"
          className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
        />

        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleReportStatus('available')}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Mark Available</span>
          </button>
          <button
            type="button"
            onClick={() => handleReportStatus('occupied')}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            <span>Mark Occupied</span>
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleReportStatus('unknown')}
            className="text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            Reset to Unknown
          </button>
          <button
            type="button"
            onClick={() => setShowQR((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            <QrCode className="h-3.5 w-3.5" />
            <span>{showQR ? 'Hide Seat QR' : 'Show Seat QR'}</span>
          </button>
        </div>

        {statusFeedback && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{statusFeedback}</span>
          </div>
        )}

        {showQR && (
          <div className="mt-3 flex flex-col items-center rounded-lg border border-slate-200 bg-slate-50 p-3 text-center">
            <canvas ref={qrCanvasRef} className="rounded bg-white p-1" />
            <p className="mt-2 font-mono text-xs font-semibold text-slate-800">
              SEATSPOT:{seat.id}
            </p>
            <button
              type="button"
              onClick={() => onOpenQRPage(seat.id)}
              className="mt-1.5 text-xs font-semibold text-blue-600 hover:underline"
            >
              Open in QR Reporter
            </button>
          </div>
        )}
      </div>

      {/* Ratings & Reviews */}
      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            Ratings & Reviews
          </h3>
          {ratingSummary.count > 0 && (
            <div className="inline-flex items-center gap-1 text-sm font-bold text-slate-900 tabular-nums">
              <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
              <span>{ratingSummary.overall.toFixed(1)}</span>
              <span className="text-xs font-normal text-slate-500">
                / 5 ({ratingSummary.count})
              </span>
            </div>
          )}
        </div>

        {ratingSummary.count > 0 ? (
          <div className="mt-3 space-y-2 text-xs">
            {[
              { label: 'Comfort', score: ratingSummary.comfort },
              { label: 'Cleanliness', score: ratingSummary.cleanliness },
              { label: 'Charging availability', score: ratingSummary.charging },
            ].map((metric) => (
              <div key={metric.label}>
                <div className="flex justify-between text-slate-600">
                  <span>{metric.label}</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {metric.score.toFixed(1)} / 5
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    style={{ width: `${(metric.score / 5) * 100}%` }}
                    className="h-full rounded-full bg-blue-600"
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-xs text-slate-500">
            No ratings yet for {seat.id}. Submit the first review below.
          </p>
        )}

        {/* Review Form */}
        <form onSubmit={handleSubmitReview} className="mt-4 space-y-3 border-t border-slate-100 pt-4">
          <p className="text-xs font-semibold text-slate-800">Rate this seat</p>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Comfort</span>
              <Stars value={comfort} onChange={setComfort} label="Comfort rating" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Cleanliness</span>
              <Stars value={cleanliness} onChange={setCleanliness} label="Cleanliness rating" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Charging</span>
              <Stars value={charging} onChange={setCharging} label="Charging availability rating" />
            </div>
          </div>

          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Your name (optional)"
            aria-label="Reviewer name"
            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />

          <textarea
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share noise level, outlet reliability, or desk space..."
            aria-label="Review comment"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />

          {reviewError && (
            <p className="text-xs font-medium text-red-600">{reviewError}</p>
          )}
          {reviewSuccess && (
            <p className="text-xs font-medium text-emerald-700">{reviewSuccess}</p>
          )}

          <button
            type="submit"
            className="w-full rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
          >
            Submit Seat Review
          </button>
        </form>

        {/* Existing reviews list */}
        {seatReviews.length > 0 && (
          <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-slate-700">
              Student Reviews ({seatReviews.length})
            </p>
            <div className="max-h-56 space-y-3 overflow-y-auto pr-1">
              {seatReviews.map((rev) => {
                const avg = ((rev.comfort + rev.cleanliness + rev.charging) / 3).toFixed(1);
                return (
                  <div
                    key={rev.id}
                    className="border-b border-slate-100 pb-3 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-800">{rev.author}</span>
                      <span className="text-slate-400 tabular-nums">
                        {formatRelativeTime(rev.createdAt)}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                      <span className="font-semibold text-slate-700">{avg} / 5</span>
                      <span aria-hidden="true">·</span>
                      <span>Comfort {rev.comfort}</span>
                      <span aria-hidden="true">·</span>
                      <span>Clean {rev.cleanliness}</span>
                      <span aria-hidden="true">·</span>
                      <span>Power {rev.charging}</span>
                    </div>
                    {rev.comment && (
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {rev.comment}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
