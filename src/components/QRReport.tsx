import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertCircle,
  ArrowRight,
  Camera,
  CameraOff,
  Check,
  CheckCircle2,
  Download,
  QrCode,
  ScanLine,
  X,
} from 'lucide-react';
import { CAMPUS_LOCATIONS } from '../data/sampleData';
import { LocationId, ReportMethod, Seat, SeatStatus } from '../types';
import {
  findSeatById,
  formatExactTime,
  formatRelativeTime,
  getStatusLabel,
} from '../utils/helpers';

interface QRReportProps {
  seats: Seat[];
  initialSeatId?: string | null;
  onUpdateSeatStatus: (
    seatId: string,
    status: SeatStatus,
    method: ReportMethod,
    reporter?: string
  ) => void;
  onViewSeatOnMap: (locationId: LocationId, seatId: string) => void;
}

interface BarcodeDetectorLike {
  detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>;
}

declare global {
  interface Window {
    BarcodeDetector?: new (options?: { formats: string[] }) => BarcodeDetectorLike;
  }
}

export default function QRReport({
  seats,
  initialSeatId,
  onUpdateSeatStatus,
  onViewSeatOnMap,
}: QRReportProps) {
  const [seatInput, setSeatInput] = useState(initialSeatId ?? 'LIB-A1');
  const [selectedStatus, setSelectedStatus] = useState<'available' | 'occupied'>('available');
  const [reporterName, setReporterName] = useState('');
  const [reportSource, setReportSource] = useState<'Manual Entry' | 'QR Scan'>('Manual Entry');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    seatId: string;
    locationId: LocationId;
    status: 'available' | 'occupied';
    method: ReportMethod;
    timestamp: number;
  } | null>(null);

  // Camera scanner state
  const [scanning, setScanning] = useState(false);
  const [scanNotice, setScanNotice] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  // QR generator preview state
  const [previewLocation, setPreviewLocation] = useState<LocationId>('library');
  const [previewSeatId, setPreviewSeatId] = useState<string>(initialSeatId ?? 'LIB-A1');
  const qrCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (initialSeatId) {
      setSeatInput(initialSeatId);
      setPreviewSeatId(initialSeatId);
      const found = findSeatById(seats, initialSeatId);
      if (found) {
        setPreviewLocation(found.locationId);
      }
    }
  }, [initialSeatId, seats]);

  const matchedSeat = useMemo(() => findSeatById(seats, seatInput), [seats, seatInput]);

  const locationSeats = useMemo(
    () => seats.filter((s) => s.locationId === previewLocation),
    [seats, previewLocation]
  );

  // Render real QR code onto canvas when previewSeatId changes
  useEffect(() => {
    if (!qrCanvasRef.current || !previewSeatId) return;
    QRCode.toCanvas(
      qrCanvasRef.current,
      `SEATSPOT:${previewSeatId}`,
      {
        width: 196,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      },
      () => {}
    );
  }, [previewSeatId]);

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setScanning(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startScanner = async () => {
    setScanNotice(null);
    setFormError(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setScanNotice(
        'Camera access is unavailable in this browser context. Use manual seat ID entry below.'
      );
      return;
    }

    if (!window.BarcodeDetector) {
      setScanNotice(
        'Your browser does not support the built-in BarcodeDetector API (supported in Chrome and Edge on desktop/Android). Please enter the seat ID manually or click "Simulate Scan" on a QR preview.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setScanning(true);

      // Attach stream after render
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });

      const detector = new window.BarcodeDetector({ formats: ['qr_code'] });

      const scanFrame = async () => {
        if (!videoRef.current || !streamRef.current) return;
        try {
          if (videoRef.current.readyState >= 2) {
            const barcodes = await detector.detect(videoRef.current);
            if (barcodes.length > 0 && barcodes[0].rawValue) {
              const raw = barcodes[0].rawValue.trim();
              const found = findSeatById(seats, raw);
              if (found) {
                setSeatInput(found.id);
                setReportSource('QR Scan');
                setScanNotice(`Scanned QR code for seat ${found.id}. Choose status and submit.`);
                stopCamera();
                return;
              } else {
                setScanNotice(`Scanned "${raw}", which is not a recognized campus seat ID.`);
              }
            }
          }
        } catch {
          // Continue scanning frames
        }
        rafRef.current = requestAnimationFrame(scanFrame);
      };

      rafRef.current = requestAnimationFrame(scanFrame);
    } catch {
      stopCamera();
      setScanNotice(
        'Camera permission was denied or requires HTTPS/localhost. You can still enter any seat ID manually.'
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!seatInput.trim()) {
      setFormError('Please enter or scan a seat ID (for example, LIB-A1).');
      return;
    }

    const found = findSeatById(seats, seatInput);
    if (!found) {
      setFormError(
        `Seat "${seatInput.trim().toUpperCase()}" was not found. Try LIB-A1, CAF-A3, AUD-A1, or COM-A2.`
      );
      return;
    }

    const method: ReportMethod = reportSource === 'QR Scan' ? 'QR Scan' : 'Manual Entry';
    onUpdateSeatStatus(found.id, selectedStatus, method, reporterName.trim() || undefined);

    setConfirmation({
      seatId: found.id,
      locationId: found.locationId,
      status: selectedStatus,
      method,
      timestamp: Date.now(),
    });
  };

  const handleDownloadQR = () => {
    if (!qrCanvasRef.current) return;
    const dataUrl = qrCanvasRef.current.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `seatspot-${previewSeatId}.png`;
    link.click();
  };

  const handleSimulateScanPreview = () => {
    setSeatInput(previewSeatId);
    setReportSource('QR Scan');
    setFormError(null);
    setConfirmation(null);
    setScanNotice(
      `Loaded ${previewSeatId} from QR code preview. Select Available or Occupied and submit.`
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-blue-600">QR & Manual Reporting</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Scan or Enter a Seat ID
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Scan a desk QR code using your device camera or type the seat code printed on the desk to update campus availability immediately.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Camera Scanner + Manual Reporting Form */}
        <div className="space-y-6 lg:col-span-7">
          {/* Camera Scanner Card */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  1. Camera QR Scanner
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Uses the browser&apos;s native BarcodeDetector API with no external services.
                </p>
              </div>

              {scanning ? (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  <CameraOff className="h-4 w-4" />
                  <span>Stop Camera</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startScanner}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Camera className="h-4 w-4" />
                  <span>Start QR Camera</span>
                </button>
              )}
            </div>

            {scanning && (
              <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-slate-900">
                <div className="relative aspect-video w-full">
                  <video
                    ref={videoRef}
                    muted
                    playsInline
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="flex h-40 w-40 items-center justify-center rounded-xl border-2 border-blue-400/90 bg-blue-500/10">
                      <ScanLine className="h-8 w-8 text-blue-300" />
                    </div>
                  </div>
                </div>
                <p className="px-3 py-2 text-xs text-slate-300">
                  Point your camera at any SeatSpot QR code on the right or on a campus desk.
                </p>
              </div>
            )}

            {scanNotice && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-blue-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <span>{scanNotice}</span>
              </div>
            )}
          </section>

          {/* Manual Seat Entry & Report Form */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-900">
              2. Seat Status Report
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Manual fallback works on every browser and device.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-5">
              <div>
                <label
                  htmlFor="seat-id-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Seat ID
                </label>
                <input
                  id="seat-id-input"
                  type="text"
                  value={seatInput}
                  onChange={(e) => {
                    setSeatInput(e.target.value.toUpperCase());
                    setReportSource('Manual Entry');
                    setFormError(null);
                  }}
                  placeholder="e.g. LIB-A1, CAF-B3, AUD-C1, COM-A4"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 uppercase placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />

                {/* Quick example buttons */}
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-slate-500">Quick fill:</span>
                  {['LIB-A1', 'CAF-A3', 'AUD-A1', 'COM-A2'].map((sampleId) => (
                    <button
                      key={sampleId}
                      type="button"
                      onClick={() => {
                        setSeatInput(sampleId);
                        setReportSource('Manual Entry');
                        setFormError(null);
                      }}
                      className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      {sampleId}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Seat Verification Box */}
              {matchedSeat ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">
                      {CAMPUS_LOCATIONS.find((l) => l.id === matchedSeat.locationId)?.name} —{' '}
                      {matchedSeat.zone} (Row {matchedSeat.row})
                    </span>
                    <span
                      className={`font-semibold ${
                        matchedSeat.status === 'available'
                          ? 'text-emerald-700'
                          : matchedSeat.status === 'occupied'
                          ? 'text-red-700'
                          : 'text-slate-600'
                      }`}
                    >
                      Currently {getStatusLabel(matchedSeat.status)}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-500 tabular-nums">
                    Last updated {formatRelativeTime(matchedSeat.lastUpdated)} via{' '}
                    {matchedSeat.reportMethod}
                  </p>
                </div>
              ) : seatInput.trim().length > 0 ? (
                <p className="text-xs font-medium text-amber-700">
                  No matching seat ID found yet. Check format (e.g. LIB-A1).
                </p>
              ) : null}

              {/* Status Toggle */}
              <div>
                <span className="block text-xs font-semibold text-slate-700">
                  New Seat Status
                </span>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedStatus('available')}
                    className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition-colors ${
                      selectedStatus === 'available'
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Check className="h-4 w-4" />
                    <span>Available</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedStatus('occupied')}
                    className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition-colors ${
                      selectedStatus === 'occupied'
                        ? 'border-red-600 bg-red-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <X className="h-4 w-4" />
                    <span>Occupied</span>
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="qr-reporter-name"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Reporter Name (optional)
                </label>
                <input
                  id="qr-reporter-name"
                  type="text"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="e.g. Alex M."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              {formError && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                Submit Seat Update
              </button>
            </form>

            {confirmation && (
              <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-emerald-950">
                      Seat {confirmation.seatId} marked{' '}
                      {getStatusLabel(confirmation.status)}
                    </p>
                    <p className="mt-0.5 text-xs text-emerald-800 tabular-nums">
                      Method: {confirmation.method} · Saved at{' '}
                      {formatExactTime(confirmation.timestamp)}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onViewSeatOnMap(confirmation.locationId, confirmation.seatId)
                      }
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-900 underline hover:text-emerald-700"
                    >
                      <span>View {confirmation.seatId} on Seat Map</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right: Real Client-Side QR Code Generator */}
        <aside className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <div className="flex items-center gap-2">
            <QrCode className="h-5 w-5 text-blue-600" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Seat QR Code Preview
            </h2>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Generate a real scannable QR code in the browser for any seat. On campus, these labels are affixed to desk corners; here they are previewed on screen for testing.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="qr-loc-select"
                className="block text-xs font-semibold text-slate-700"
              >
                Location
              </label>
              <select
                id="qr-loc-select"
                value={previewLocation}
                onChange={(e) => {
                  const nextLoc = e.target.value as LocationId;
                  setPreviewLocation(nextLoc);
                  const first = seats.find((s) => s.locationId === nextLoc);
                  if (first) setPreviewSeatId(first.id);
                }}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {CAMPUS_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="qr-seat-select"
                className="block text-xs font-semibold text-slate-700"
              >
                Seat ID
              </label>
              <select
                id="qr-seat-select"
                value={previewSeatId}
                onChange={(e) => setPreviewSeatId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-semibold text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {locationSeats.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} ({s.zone})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
            <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-xs">
              <canvas ref={qrCanvasRef} />
            </div>
            <p className="mt-3 font-mono text-sm font-bold text-slate-900">
              {previewSeatId}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Payload: SEATSPOT:{previewSeatId}
            </p>

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={handleSimulateScanPreview}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <ScanLine className="h-3.5 w-3.5" />
                <span>Simulate Scan</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadQR}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download PNG</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
