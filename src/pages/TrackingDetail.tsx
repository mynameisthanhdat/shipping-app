import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import TrackingHelpLinks from '../components/Education/TrackingHelpLinks';
import Logo from '../components/layout/Logo';
import TrackingDemoHint from '../components/Tracking/TrackingDemoHint';
import TrackingStatusCard from '../components/Tracking/TrackingStatusCard';
import TrackingSummary from '../components/Tracking/TrackingSummary';
import TrackingTimeline from '../components/Tracking/TrackingTimeline';
import { findShipment } from '../mocks/tracking';
import { PATHS } from '../routes/paths';

const NotFound: React.FC<{ consignmentNumber: string }> = ({ consignmentNumber }) => (
  <div className="mx-auto max-w-xl rounded-2xl border border-black/10 bg-white p-8 text-center shadow-card">
    <h2 className="text-[15px] font-bold text-ink">
      No consignment found for {consignmentNumber}
    </h2>
    <p className="mt-2 text-sm text-muted">
      Check the number and try again. Consignments can take up to an hour to appear after
      booking.
    </p>

    <Link
      to={PATHS.tracking}
      className="mt-6 inline-block rounded-lg bg-brand px-6 py-3 text-sm font-bold text-ink shadow-brand transition-colors hover:bg-brand-hover"
    >
      Track another consignment
    </Link>

    <TrackingDemoHint className="mt-6 text-left" />
  </div>
);

const TrackingDetail: React.FC = () => {
  const navigate = useNavigate();
  const { consignmentNumber = '' } = useParams();
  const [query, setQuery] = useState(consignmentNumber);
  const shipment = findShipment(consignmentNumber);

  useEffect(() => {
    setQuery(consignmentNumber);
    window.scrollTo(0, 0);
  }, [consignmentNumber]);

  const handleQuickLookup = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate(`${PATHS.tracking}/${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f6f8] text-ink">
      <header className="border-b-4 border-brand bg-ink text-white">
        <div className="mx-auto flex max-w-container flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div className="flex items-center gap-3.5">
            <Logo className="text-xl text-white" />
            <Link
              to={PATHS.tracking}
              className="hidden rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-brand transition-colors hover:border-brand sm:inline-flex"
            >
              Tracking Portal
            </Link>
          </div>

          <form
            onSubmit={handleQuickLookup}
            className="order-3 flex w-full gap-2 md:order-2 md:max-w-md md:flex-1"
          >
            <input
              type="text"
              aria-label="Track another consignment number"
              value={query}
              placeholder="Enter consignment number..."
              onChange={(event) => setQuery(event.target.value)}
              className="w-full rounded-md border border-white/15 bg-white/10 px-3.5 py-2 text-sm text-white placeholder:text-white/50 focus:border-brand focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-md bg-brand px-4 py-2 text-sm font-bold text-ink transition-colors hover:bg-brand-hover"
            >
              Track
            </button>
          </form>

          <Link
            to={PATHS.home}
            className="order-2 whitespace-nowrap text-sm font-semibold text-white/80 transition-colors hover:text-white md:order-3"
          >
            &larr; Back to home
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-container flex-1 px-6 py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              to={PATHS.tracking}
              className="text-xs font-bold uppercase tracking-wider text-brand-deep transition-colors hover:text-brand-deep-hover"
            >
              &larr; All tracking tools
            </Link>
            <h1 className="mt-1 text-2xl font-bold text-ink sm:text-3xl">
              Consignment {consignmentNumber}
            </h1>
          </div>
        </div>

        {shipment ? (
          <>
            <TrackingStatusCard shipment={shipment} />

            <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
              <section className="rounded-2xl border border-black/10 bg-white p-6 shadow-card">
                <h2 className="text-[15px] font-bold uppercase tracking-wide text-ink">
                  Tracking history
                </h2>
                <div className="mt-5">
                  <TrackingTimeline events={shipment.events} />
                </div>
              </section>

              <TrackingSummary shipment={shipment} />
            </div>

            <p className="mt-8 text-center text-sm text-muted">
              Tracking a different parcel?{' '}
              <Link
                to={PATHS.tracking}
                className="font-bold text-brand-deep transition-colors hover:text-brand-deep-hover"
              >
                Look up another consignment
              </Link>
            </p>
          </>
        ) : (
          <NotFound consignmentNumber={consignmentNumber} />
        )}

        <div className="mt-12 rounded-xl border border-black/10 bg-white p-6">
          <TrackingHelpLinks />
        </div>
      </main>

      <footer className="border-t border-black/10 bg-white">
        <div className="mx-auto flex max-w-container flex-wrap items-center justify-between gap-4 px-6 py-4 text-xs text-muted">
          <span>&copy; BEE DIRECT. All rights reserved.</span>
          <div className="flex items-center gap-5">
            <Link to={PATHS.home} className="transition-colors hover:text-ink">
              Home
            </Link>
            <Link to={PATHS.quote} className="transition-colors hover:text-ink">
              Get Instant Quote
            </Link>
            <Link to={PATHS.contactUs} className="transition-colors hover:text-ink">
              Contact Us
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default TrackingDetail;
