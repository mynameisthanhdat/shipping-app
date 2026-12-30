import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AccountSignupForm from '../components/Account/AccountSignupForm';
import Logo from '../components/layout/Logo';
import { PATHS } from '../routes/paths';
import { AccountSignupDetails } from '../types/account';

/** Details handed over by another page, e.g. the Account Enquiries form. */
type SignUpState = { accountSignup?: AccountSignupDetails } | null;

const BENEFITS = [
  {
    title: 'Instant 10% member discount',
    description: 'Save automatically on every booking from day one with zero monthly fees.',
  },
  {
    title: 'Up to 30% off for regular shippers',
    description: 'Unlock volume-based discounts that stay locked in even during quieter months.',
  },
  {
    title: 'Top Australian courier network',
    description: 'Compare Couriers Please, Allied Express, TNT, Aramex, Northline and more.',
  },
  {
    title: 'Built for ecommerce & business',
    description: 'Sync Shopify, WooCommerce and eBay orders with live tracking updates.',
  },
];

const CheckIcon: React.FC = () => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="h-3.5 w-3.5"
  >
    <path d="M4.5 10.5 8 14l7.5-8" />
  </svg>
);

const SignUp: React.FC = () => {
  const { state } = useLocation();
  const handedOver = (state as SignUpState)?.accountSignup;
  const [createdFor, setCreatedFor] = useState<string>();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="grid min-h-screen bg-[#f5f6f8] lg:grid-cols-[40%_60%]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink px-10 py-10 text-white lg:flex xl:px-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-12 h-80 w-80 rounded-full bg-brand/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-brand-dark/15 blur-3xl"
        />

        <div className="relative z-10 flex items-center justify-between">
          <Logo className="text-xl text-white" />
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand">
            100% Free
          </span>
        </div>

        <div className="relative z-10 my-10">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
            Free shipping account
          </p>
          <h2 className="mt-3 text-3xl font-bold leading-tight text-white">
            Start shipping smarter and saving on every delivery.
          </h2>
          <p className="mt-3.5 text-sm leading-relaxed text-white/75">
            Instant online approval. No setup fees, no minimum weekly spend, no lock-in
            contracts.
          </p>

          <ul className="mt-8 space-y-4">
            {BENEFITS.map((benefit) => (
              <li
                key={benefit.title}
                className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-white/5 p-4"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-ink">
                  <CheckIcon />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-white">{benefit.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-white/70">
                    {benefit.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-white/55">
          <span>&copy; BEE DIRECT</span>
          <span>Trusted by 50,000+ businesses</span>
        </div>
      </aside>

      <div className="flex flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-black/5 bg-white px-6 py-4 lg:border-b-0 lg:bg-transparent lg:px-10 lg:py-6">
          <div className="lg:hidden">
            <Logo className="text-lg text-ink" markClassName="h-6" />
          </div>

          <Link
            to={PATHS.home}
            className="text-sm font-semibold text-muted transition-colors hover:text-ink"
          >
            &larr; Back to home
          </Link>

          <div className="hidden items-center gap-3 text-sm sm:flex">
            <span className="text-muted">Already a member?</span>
            <Link
              to={PATHS.signIn}
              className="rounded-md border border-black/15 bg-white px-3.5 py-1.5 text-xs font-bold text-ink transition-colors hover:border-brand-dark hover:text-brand-deep"
            >
              Sign in
            </Link>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 py-8 lg:px-10">
          <div className="text-center lg:text-left">
            <span className="inline-flex rounded-full bg-brand-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-deep">
              Create account
            </span>
            <h1 className="mt-3 text-3xl font-bold text-ink">Create your free account</h1>
            <p className="mt-2 text-sm text-muted">
              Join BEE DIRECT in minutes and unlock instant member-only courier rates.
            </p>
          </div>

          <div className="mt-7">
            {createdFor ? (
              <div className="rounded-2xl border border-black/10 bg-white p-8 text-center shadow-card">
                <h2 className="text-[15px] font-bold text-ink">Account details captured</h2>
                <p className="mt-2 text-sm text-ink">
                  {`Thanks ${createdFor} — your details passed validation. The accounts API is not connected yet, so no account has been created.`}
                </p>
                <button
                  type="button"
                  onClick={() => setCreatedFor(undefined)}
                  className="mt-6 rounded-lg border border-black/10 px-6 py-2.5 text-sm font-bold text-ink transition-colors hover:border-ink/30"
                >
                  Back to the form
                </button>
              </div>
            ) : (
              <>
                <AccountSignupForm
                  initialValue={handedOver}
                  onSubmit={(details) => setCreatedFor(details.name.trim())}
                />

                <p className="mt-6 text-center text-sm text-muted">
                  Already have an account?{' '}
                  <Link
                    to={PATHS.signIn}
                    className="font-bold text-brand-deep transition-colors hover:text-brand-deep-hover"
                  >
                    Sign in
                  </Link>
                </p>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default SignUp;
