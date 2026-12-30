import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import TrackingHelpLinks from '../components/Education/TrackingHelpLinks';
import Logo from '../components/layout/Logo';
import TrackingDemoHint from '../components/Tracking/TrackingDemoHint';
import { FieldError } from '../components/ui/fields';
import { PATHS } from '../routes/paths';
import { TRACKING_STAGES, TRACKING_STAGE_LABELS } from '../types/tracking';

const SearchIcon: React.FC = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="h-5 w-5 text-muted-placeholder"
  >
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

const Tracking: React.FC = () => {
  const navigate = useNavigate();
  const [consignmentNumber, setConsignmentNumber] = useState('');
  const [error, setError] = useState<string>();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = consignmentNumber.trim();

    if (!trimmed) {
      setError('Enter a consignment or reference number.');
      return;
    }

    setError(undefined);
    navigate(`${PATHS.tracking}/${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f6f8] text-ink">
      <header className="border-b-4 border-brand bg-ink text-white">
        <div className="mx-auto flex max-w-container items-center justify-between gap-4 px-6 py-5">
          <div className="flex items-center gap-3.5">
            <Logo className="text-xl text-white" />
            <span className="hidden rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-brand sm:inline-flex">
              Tracking Portal
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to={PATHS.quote}
              className="hidden whitespace-nowrap rounded-md border border-white/20 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-brand hover:text-brand sm:inline-flex"
            >
              Get Instant Quote
            </Link>
            <Link
              to={PATHS.home}
              className="whitespace-nowrap text-sm font-semibold text-white/80 transition-colors hover:text-white"
            >
              &larr; Back to home
            </Link>
          </div>
        </div>

        <div className="mx-auto max-w-4xl px-6 pb-20 pt-10 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
            Real-time Freight Visibility
          </p>
          <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
            Track your consignment
          </h1>
          <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
            Enter your consignment or reference number to check live carrier scans, current
            location and estimated delivery window.
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 pb-16">
        <section
          aria-label="Consignment lookup"
          className="-mt-12 rounded-2xl border border-black/10 bg-white p-5 shadow-card sm:p-7"
        >
          <form id="tracking-lookup" onSubmit={handleSubmit} noValidate>
            <label
              htmlFor="consignment-number"
              className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted"
            >
              Consignment / Reference Number
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">
                  <SearchIcon />
                </span>
                <input
                  id="consignment-number"
                  type="text"
                  autoFocus
                  value={consignmentNumber}
                  placeholder="e.g. BD-100001"
                  onChange={(event) => {
                    setConsignmentNumber(event.target.value);
                    if (error) setError(undefined);
                  }}
                  className="w-full rounded-lg border border-black/15 bg-white py-3.5 pl-11 pr-4 text-sm text-ink placeholder:text-muted-placeholder focus:border-brand-dark focus:outline-none focus:ring-2 focus:ring-brand/25"
                />
              </div>

              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-brand px-8 py-3.5 text-sm font-bold text-ink shadow-brand transition-colors hover:bg-brand-hover"
              >
                Track Shipment
              </button>
            </div>

            <FieldError message={error} />
          </form>
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          <div className="space-y-6">
            <TrackingDemoHint />

            <section className="rounded-xl border border-black/10 bg-white p-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-ink">
                Delivery milestones
              </h2>
              <p className="mt-1.5 text-sm text-muted">
                Every consignment progresses through five live tracking stages from pickup to
                proof of delivery.
              </p>

              <ol className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
                {TRACKING_STAGES.map((stage, index) => (
                  <li
                    key={stage}
                    className="rounded-lg border border-black/10 bg-[#f5f6f8] px-3 py-2.5 text-center"
                  >
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs font-bold text-ink">
                      {index + 1}
                    </span>
                    <p className="mt-1.5 text-xs font-semibold text-ink">
                      {TRACKING_STAGE_LABELS[stage]}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <aside className="flex flex-col justify-between gap-6 rounded-xl border border-black/10 bg-white p-6">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-ink">
                Need help with a parcel?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                If your order status isn&apos;t showing up yet, don&apos;t worry — new
                consignments can take up to an hour after booking to appear in carrier scan
                feeds.
              </p>

              <div className="mt-5 border-t border-black/10 pt-4">
                <TrackingHelpLinks />
              </div>
            </div>

            <div className="rounded-lg bg-brand-soft/60 p-4">
              <p className="text-xs font-semibold text-ink">
                Missing collection or delayed delivery?
              </p>
              <Link
                to={PATHS.contactUs}
                className="mt-2 inline-flex text-sm font-bold text-brand-deep transition-colors hover:text-brand-deep-hover"
              >
                Contact support &rarr;
              </Link>
            </div>
          </aside>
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

export default Tracking;
