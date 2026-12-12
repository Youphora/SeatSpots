import { useState } from 'react';
import AIDetection from './components/AIDetection';
import Footer from './components/Footer';
import HomeDashboard from './components/HomeDashboard';
import HowItWorks from './components/HowItWorks';
import LocationView from './components/LocationView';
import Navbar from './components/Navbar';
import QRReport from './components/QRReport';
import {
  AppPage,
  LocationId,
  ReportMethod,
  Seat,
  SeatReview,
  SeatStatus,
} from './types';
import {
  loadReviews,
  loadSeats,
  resetAllSampleData,
  saveReviews,
  saveSeats,
} from './utils/storage';

export default function App() {
  const [seats, setSeats] = useState<Seat[]>(() => loadSeats());
  const [reviews, setReviews] = useState<SeatReview[]>(() => loadReviews());
  const [activePage, setActivePage] = useState<AppPage>('overview');
  const [selectedLocationId, setSelectedLocationId] = useState<LocationId>('library');
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>('LIB-A1');
  const [qrTargetSeatId, setQrTargetSeatId] = useState<string | null>('LIB-A1');

  const navigateTo = (page: AppPage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectLocation = (locationId: LocationId, seatId?: string) => {
    setSelectedLocationId(locationId);
    if (seatId) {
      setSelectedSeatId(seatId);
    } else {
      const firstSeat = seats.find((s) => s.locationId === locationId);
      setSelectedSeatId(firstSeat?.id ?? null);
    }
    navigateTo('location');
  };

  const handleUpdateSeatStatus = (
    seatId: string,
    status: SeatStatus,
    method: ReportMethod,
    reporter?: string
  ) => {
    setSeats((prev) => {
      const next = prev.map((seat) =>
        seat.id.toUpperCase() === seatId.toUpperCase()
          ? {
              ...seat,
              status,
              reportMethod: method,
              lastUpdated: Date.now(),
              lastReporter: reporter,
            }
          : seat
      );
      saveSeats(next);
      return next;
    });
  };

  const handleApplyDetections = (
    locationId: LocationId,
    detections: Array<{ seatId: string; status: 'available' | 'occupied' }>
  ) => {
    const detectionMap = new Map(
      detections.map((d) => [d.seatId.toUpperCase(), d.status])
    );

    setSeats((prev) => {
      const now = Date.now();
      const next = prev.map((seat) => {
        if (seat.locationId !== locationId) return seat;
        const detected = detectionMap.get(seat.id.toUpperCase());
        if (!detected) return seat;
        return {
          ...seat,
          status: detected,
          reportMethod: 'AI Detection (Simulated)' as ReportMethod,
          lastUpdated: now,
        };
      });
      saveSeats(next);
      return next;
    });
  };

  const handleAddReview = (reviewData: Omit<SeatReview, 'id' | 'createdAt'>) => {
    const newReview: SeatReview = {
      ...reviewData,
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: Date.now(),
    };
    setReviews((prev) => {
      const next = [newReview, ...prev];
      saveReviews(next);
      return next;
    });
  };

  const handleOpenQRPage = (seatId: string) => {
    setQrTargetSeatId(seatId);
    navigateTo('qr-report');
  };

  const handleResetSampleData = () => {
    const restored = resetAllSampleData();
    setSeats(restored.seats);
    setReviews(restored.reviews);
    setSelectedSeatId('LIB-A1');
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar activePage={activePage} onNavigate={navigateTo} />

      <main className="flex-1">
        {activePage === 'overview' && (
          <HomeDashboard
            seats={seats}
            reviews={reviews}
            onSelectLocation={handleSelectLocation}
            onNavigate={navigateTo}
          />
        )}

        {activePage === 'location' && (
          <LocationView
            seats={seats}
            reviews={reviews}
            selectedLocationId={selectedLocationId}
            selectedSeatId={selectedSeatId}
            onSelectLocation={(locId) => handleSelectLocation(locId)}
            onSelectSeat={setSelectedSeatId}
            onUpdateSeatStatus={handleUpdateSeatStatus}
            onAddReview={handleAddReview}
            onOpenQRPage={handleOpenQRPage}
            onBackHome={() => navigateTo('overview')}
          />
        )}

        {activePage === 'qr-report' && (
          <QRReport
            seats={seats}
            initialSeatId={qrTargetSeatId}
            onUpdateSeatStatus={handleUpdateSeatStatus}
            onViewSeatOnMap={handleSelectLocation}
          />
        )}

        {activePage === 'ai-detection' && (
          <AIDetection
            seats={seats}
            onApplyDetections={handleApplyDetections}
          />
        )}

        {activePage === 'how-it-works' && (
          <HowItWorks onNavigate={navigateTo} />
        )}
      </main>

      <Footer
        onNavigate={navigateTo}
        onResetSampleData={handleResetSampleData}
      />
    </div>
  );
}
