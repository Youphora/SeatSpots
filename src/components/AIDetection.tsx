import { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Info,
  RefreshCw,
  UploadCloud,
} from 'lucide-react';
import { CAMPUS_LOCATIONS } from '../data/sampleData';
import { DetectionBox, LocationId, Seat } from '../types';
import { formatExactTime } from '../utils/helpers';

interface AIDetectionProps {
  seats: Seat[];
  onApplyDetections: (
    locationId: LocationId,
    detections: Array<{ seatId: string; status: 'available' | 'occupied' }>
  ) => void;
}

function generateSimulatedDetections(locationSeats: Seat[]): DetectionBox[] {
  const cols = locationSeats.length <= 18 ? 6 : locationSeats.length === 20 ? 5 : 6;
  const rows = Math.ceil(locationSeats.length / cols);

  const viewWidth = 800;
  const viewHeight = 460;
  const padX = 56;
  const padY = 64;
  const usableW = viewWidth - padX * 2;
  const usableH = viewHeight - padY * 2;
  const cellW = usableW / cols;
  const cellH = usableH / rows;

  return locationSeats.map((seat, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);

    // Base status from current seat state (if unknown, pick realistic split)
    const baseState: 'available' | 'occupied' =
      seat.status === 'unknown'
        ? idx % 2 === 0
          ? 'available'
          : 'occupied'
        : seat.status;

    // ~8% synthetic detection variance to demonstrate real-world CV error margin
    const flip = Math.random() < 0.08;
    const detectedStatus: 'available' | 'occupied' = flip
      ? baseState === 'available'
        ? 'occupied'
        : 'available'
      : baseState;

    const confidence = Math.floor(78 + Math.random() * 22); // 78% - 99%
    const matchesMap =
      seat.status === 'unknown' ? false : detectedStatus === seat.status;

    const w = Math.min(96, cellW - 18);
    const h = Math.min(72, cellH - 18);
    const x = padX + col * cellW + (cellW - w) / 2;
    const y = padY + row * cellH + (cellH - h) / 2;

    return {
      seatId: seat.id,
      detectedStatus,
      confidence,
      matchesMap,
      x,
      y,
      w,
      h,
    };
  });
}

export default function AIDetection({
  seats,
  onApplyDetections,
}: AIDetectionProps) {
  const [selectedLocationId, setSelectedLocationId] = useState<LocationId>('library');
  const [detections, setDetections] = useState<DetectionBox[]>([]);
  const [scannedAt, setScannedAt] = useState<number>(Date.now());
  const [selectedBoxId, setSelectedBoxId] = useState<string | null>(null);
  const [appliedMessage, setAppliedMessage] = useState<string | null>(null);

  const location =
    CAMPUS_LOCATIONS.find((l) => l.id === selectedLocationId) ??
    CAMPUS_LOCATIONS[0];

  const locationSeats = useMemo(
    () => seats.filter((s) => s.locationId === selectedLocationId),
    [seats, selectedLocationId]
  );

  const runSimulation = (locSeats: Seat[]) => {
    const next = generateSimulatedDetections(locSeats);
    setDetections(next);
    setScannedAt(Date.now());
    setSelectedBoxId(next[0]?.seatId ?? null);
    setAppliedMessage(null);
  };

  useEffect(() => {
    runSimulation(locationSeats);
    // Re-run simulation only when switching location
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLocationId]);

  const summary = useMemo(() => {
    const total = detections.length;
    const occupied = detections.filter((d) => d.detectedStatus === 'occupied').length;
    const vacant = detections.filter((d) => d.detectedStatus === 'available').length;
    const avgConfidence =
      total > 0
        ? Math.round(
            detections.reduce((sum, d) => sum + d.confidence, 0) / total
          )
        : 0;
    return { total, occupied, vacant, avgConfidence };
  }, [detections]);

  const selectedBox = useMemo(
    () => detections.find((d) => d.seatId === selectedBoxId) ?? null,
    [detections, selectedBoxId]
  );

  const handleApplyToMap = () => {
    onApplyDetections(
      selectedLocationId,
      detections.map((d) => ({ seatId: d.seatId, status: d.detectedStatus }))
    );
    setAppliedMessage(
      `Applied ${detections.length} simulated detections to the ${location.name} seat map.`
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-blue-600">
            Computer Vision Demonstration
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            AI Occupancy Detection
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Visualizes how overhead camera bounding boxes classify desks as vacant or occupied, compute confidence scores, and sync occupancy counts to the SeatSpot dashboard.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => runSimulation(locationSeats)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className="h-4 w-4 text-blue-600" />
            <span>Simulate New Detection</span>
          </button>
          <button
            type="button"
            onClick={handleApplyToMap}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <UploadCloud className="h-4 w-4" />
            <span>Apply to Live Map</span>
          </button>
        </div>
      </div>

      {/* Mandatory clear simulation disclosure banner */}
      <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <div>
          <span className="font-semibold">Simulated Frontend Demonstration:</span>{' '}
          This camera feed is a synthetic architectural preview drawn in the browser. Bounding-box predictions are generated from current seat data with ~8% simulated detection variance and 78–99% randomized confidence — no live CCTV footage or trained computer-vision model is running.
        </div>
      </div>

      {appliedMessage && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
          <span>{appliedMessage}</span>
        </div>
      )}

      {/* Location selector & KPI summary */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Select camera location"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/80 p-1"
        >
          {CAMPUS_LOCATIONS.map((loc) => (
            <button
              key={loc.id}
              type="button"
              role="tab"
              aria-selected={loc.id === selectedLocationId}
              onClick={() => setSelectedLocationId(loc.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                loc.id === selectedLocationId
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {loc.name}
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-500 tabular-nums">
          Simulated frame captured: {formatExactTime(scannedAt)}
        </p>
      </div>

      {/* Metrics Strip */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">Seats Detected</p>
          <p className="mt-1 font-display text-xl font-bold text-slate-900 tabular-nums">
            {summary.total}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">Vacant Detected</p>
          <p className="mt-1 font-display text-xl font-bold text-emerald-700 tabular-nums">
            {summary.vacant}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">Occupied Detected</p>
          <p className="mt-1 font-display text-xl font-bold text-red-700 tabular-nums">
            {summary.occupied}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-xs text-slate-500">Simulated Confidence</p>
          <p className="mt-1 font-display text-xl font-bold text-blue-700 tabular-nums">
            {summary.avgConfidence}%
          </p>
        </div>
      </div>

      {/* Simulated Camera Preview + Inspector */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900 shadow-sm lg:col-span-8">
          {/* Camera top bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-2.5 text-xs text-slate-300">
            <div className="flex items-center gap-2 font-mono">
              <Camera className="h-4 w-4 text-blue-400" />
              <span>{location.cameraLabel}</span>
            </div>
            <div className="flex items-center gap-3 font-mono text-[11px]">
              <span className="rounded border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 font-semibold text-amber-300">
                SIMULATED
              </span>
              <span className="text-slate-400">1280×720</span>
            </div>
          </div>

          {/* Synthetic CCTV architectural viewport with bounding boxes */}
          <div className="relative bg-slate-950 p-2 sm:p-4">
            <svg
              viewBox="0 0 800 460"
              className="w-full rounded-lg border border-slate-800 bg-[#0b1220]"
              role="img"
              aria-label={`Simulated overhead camera preview for ${location.name} showing bounding boxes around seats`}
            >
              {/* Subtle architectural floor grid */}
              <defs>
                <pattern
                  id="cctv-grid"
                  width="40"
                  height="40"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="rgba(148, 163, 184, 0.08)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="800" height="460" fill="url(#cctv-grid)" />

              {/* Room perimeter walls */}
              <rect
                x="24"
                y="24"
                width="752"
                height="412"
                rx="8"
                fill="none"
                stroke="rgba(148, 163, 184, 0.2)"
                strokeWidth="1.5"
              />

              {/* Walkway aisle line */}
              <line
                x1="24"
                y1="230"
                x2="776"
                y2="230"
                stroke="rgba(148, 163, 184, 0.14)"
                strokeDasharray="6 6"
                strokeWidth="1.5"
              />

              {/* Desks and CV Bounding Boxes */}
              {detections.map((box) => {
                const isVacant = box.detectedStatus === 'available';
                const strokeColor = isVacant ? '#22c55e' : '#ef4444';
                const fillColor = isVacant
                  ? 'rgba(34, 197, 94, 0.12)'
                  : 'rgba(239, 68, 68, 0.16)';
                const labelBg = isVacant ? '#16a34a' : '#dc2626';
                const isSelected = box.seatId === selectedBoxId;

                return (
                  <g
                    key={box.seatId}
                    onClick={() => setSelectedBoxId(box.seatId)}
                    className="cursor-pointer"
                  >
                    {/* Simulated desk + chair silhouette */}
                    <rect
                      x={box.x + 8}
                      y={box.y + 12}
                      width={box.w - 16}
                      height={box.h - 24}
                      rx="4"
                      fill="#1e293b"
                      stroke="#334155"
                      strokeWidth="1"
                    />
                    {!isVacant && (
                      <circle
                        cx={box.x + box.w / 2}
                        cy={box.y + box.h / 2}
                        r="10"
                        fill="#475569"
                        stroke="#94a3b8"
                        strokeWidth="1"
                      />
                    )}

                    {/* Detection bounding box */}
                    <rect
                      x={box.x}
                      y={box.y}
                      width={box.w}
                      height={box.h}
                      rx="3"
                      fill={fillColor}
                      stroke={isSelected ? '#60a5fa' : strokeColor}
                      strokeWidth={isSelected ? 2.5 : 1.75}
                    />

                    {/* Bounding box label */}
                    <rect
                      x={box.x}
                      y={box.y - 16}
                      width={box.w}
                      height="16"
                      rx="2"
                      fill={labelBg}
                    />
                    <text
                      x={box.x + 4}
                      y={box.y - 4}
                      fill="#ffffff"
                      fontSize="9.5"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="600"
                    >
                      {box.seatId} · {box.confidence}%
                    </text>

                    {/* Status inside box */}
                    <text
                      x={box.x + box.w / 2}
                      y={box.y + box.h - 6}
                      textAnchor="middle"
                      fill={isVacant ? '#86efac' : '#fca5a5'}
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="600"
                    >
                      {isVacant ? 'VACANT' : 'OCCUPIED'}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right: Selected Bounding Box Inspector & Legend */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="font-display text-base font-bold text-slate-900">
              Detection Inspector
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Click any bounding box in the preview to inspect its simulated prediction.
            </p>

            {selectedBox ? (
              <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Seat ID</span>
                  <span className="font-mono font-bold text-slate-900">
                    {selectedBox.seatId}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Detected State</span>
                  <span
                    className={`font-semibold ${
                      selectedBox.detectedStatus === 'available'
                        ? 'text-emerald-700'
                        : 'text-red-700'
                    }`}
                  >
                    {selectedBox.detectedStatus === 'available'
                      ? 'Vacant (Available)'
                      : 'Occupied'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Simulated Confidence</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {selectedBox.confidence}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Matches Current Map</span>
                  <span className="font-medium text-slate-800">
                    {selectedBox.matchesMap ? 'Yes' : 'Differs / Unknown'}
                  </span>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-xs text-slate-500">
                Select a bounding box to view details.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-900">
              Bounding Box Key
            </h3>
            <div className="mt-3 space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded-xs border-2 border-emerald-500 bg-emerald-500/20" />
                <span>Green box — Vacant seat detected</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded-xs border-2 border-red-500 bg-red-500/20" />
                <span>Red box — Occupied seat detected</span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Detection Output Table */}
      <section className="mt-8 rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-display text-base font-bold text-slate-900">
            Simulated Detection Log — {location.name}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Seat ID</th>
                <th className="px-4 py-2.5 font-semibold">Zone</th>
                <th className="px-4 py-2.5 font-semibold">Detected Class</th>
                <th className="px-4 py-2.5 text-right font-semibold">Confidence</th>
                <th className="px-4 py-2.5 text-right font-semibold">Map Sync</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {detections.map((d) => {
                const seatObj = locationSeats.find((s) => s.id === d.seatId);
                return (
                  <tr
                    key={d.seatId}
                    onClick={() => setSelectedBoxId(d.seatId)}
                    className={`cursor-pointer hover:bg-slate-50 ${
                      d.seatId === selectedBoxId ? 'bg-blue-50/50' : ''
                    }`}
                  >
                    <td className="px-4 py-2.5 font-mono font-semibold text-slate-900">
                      {d.seatId}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">
                      {seatObj?.zone ?? '—'}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`font-semibold ${
                          d.detectedStatus === 'available'
                            ? 'text-emerald-700'
                            : 'text-red-700'
                        }`}
                      >
                        {d.detectedStatus === 'available' ? 'Vacant' : 'Occupied'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-800 tabular-nums">
                      {d.confidence}%
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-600">
                      {d.matchesMap ? 'In sync' : 'Pending apply'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
