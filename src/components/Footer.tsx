import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { AppPage } from '../types';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
  onResetSampleData: () => void;
}

export default function Footer({ onNavigate, onResetSampleData }: FooterProps) {
  const [confirming, setConfirming] = useState(false);
  const [justReset, setJustReset] = useState(false);

  const handleConfirmReset = () => {
    onResetSampleData();
    setConfirming(false);
    setJustReset(true);
    setTimeout(() => setJustReset(false), 3000);
  };

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-base font-bold text-slate-900">SeatSpot</p>
          <p className="mt-1 text-sm text-slate-500">
            Campus seat availability across Library, Cafeteria, Auditorium, and Common Area.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className="text-slate-600 hover:text-slate-900 transition-colors"
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => onNavigate('location')}
            className="text-slate-600 hover:text-slate-900 transition-colors"
          >
            Seat Map
          </button>
          <button
            type="button"
            onClick={() => onNavigate('qr-report')}
            className="text-slate-600 hover:text-slate-900 transition-colors"
          >
            QR Report
          </button>
          <button
            type="button"
            onClick={() => onNavigate('ai-detection')}
            className="text-slate-600 hover:text-slate-900 transition-colors"
          >
            AI Detection
          </button>
          <button
            type="button"
            onClick={() => onNavigate('how-it-works')}
            className="text-slate-600 hover:text-slate-900 transition-colors"
          >
            How It Works
          </button>

          <span className="hidden h-4 w-px bg-slate-200 sm:inline-block" aria-hidden="true" />

          {justReset ? (
            <span className="text-xs font-medium text-emerald-700">
              Sample data restored
            </span>
          ) : confirming ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600">Restore defaults?</span>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset sample data</span>
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
