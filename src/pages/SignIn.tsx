import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LoginForm from '../components/Account/LoginForm';
import Logo from '../components/layout/Logo';
import { PATHS } from '../routes/paths';

const HIGHLIGHTS = [
  { value: '50,000+', label: 'Australian businesses' },
  { value: 'Up to 30%', label: 'Member freight savings' },
  { value: '24/7', label: 'Live parcel tracking' },
];

const SignIn: React.FC = () => {
  const [notice, setNotice] = useState<string>();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="grid min-h-screen bg-[#f5f6f8] lg:grid-cols-[46%_54%]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink px-10 py-10 text-white lg:flex xl:px-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-brand-dark/15 blur-3xl"
        />

        <div className="relative z-10 flex items-center justify-between">
          <Logo className="text-xl text-white" />
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand">
            Member Access
          </span>
        </div>

        <div className="relative z-10 my-12 max-w-md">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
            Australia-wide logistics
          </p>
          <h2 className="mt-3 text-3xl font-bold leading-tight text-white xl:text-4xl">
            Manage shipments &amp; unlock member rates in one place.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/75">
            Book couriers in seconds, print consignment notes, and track every delivery
            across Australia from your BEE DIRECT dashboard.
          </p>

          <dl className="mt-8 grid grid-cols-3 gap-3">
            {HIGHLIGHTS.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-white/10 bg-white/5 p-3.5"
              >
                <dt className="text-lg font-bold text-brand">{item.value}</dt>
                <dd className="mt-1 text-xs leading-snug text-white/75">{item.label}</dd>
              </div>
            ))}
          </dl>

          <figure className="mt-8 rounded-xl border border-white/10 bg-white/5 p-5">
            <blockquote className="text-sm leading-relaxed text-white/90">
              &ldquo;Booking is so easy and rates are unbeatable. Highly recommend for any
              small business shipping Australia-wide.&rdquo;
            </blockquote>
            <figcaption className="mt-3 text-xs font-semibold text-brand">
              Sarah K. &mdash; Online Retailer, Melbourne
            </figcaption>
          </figure>
        </div>

        <p className="relative z-10 text-xs text-white/50">
          &copy; BEE DIRECT. Affordable shipping for everyone.
        </p>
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
            <span className="text-muted">New to BEE DIRECT?</span>
            <Link
              to={PATHS.signUp}
              className="rounded-md border border-black/15 bg-white px-3.5 py-1.5 text-xs font-bold text-ink transition-colors hover:border-brand-dark hover:text-brand-deep"
            >
              Create account
            </Link>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-10">
          <div className="text-center lg:text-left">
            <span className="inline-flex rounded-full bg-brand-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-deep">
              Sign in
            </span>
            <h1 className="mt-3 text-3xl font-bold text-ink">Welcome back</h1>
            <p className="mt-2 text-sm text-muted">
              Log in to your BEE DIRECT account to book shipments and track savings.
            </p>
          </div>

          <div className="mt-7">
            <LoginForm
              notice={notice}
              onSubmit={() =>
                setNotice('Sign-in is not connected to an accounts API yet.')
              }
            />

            <p className="mt-6 text-center text-sm text-muted">
              Don&apos;t have an account?{' '}
              <Link
                to={PATHS.signUp}
                className="font-bold text-brand-deep transition-colors hover:text-brand-deep-hover"
              >
                Create account
              </Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
};

export default SignIn;
