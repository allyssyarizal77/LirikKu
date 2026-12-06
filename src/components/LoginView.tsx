import React, { useState } from 'react';
import { useStudio } from '../context/StudioContext';

export const LoginView: React.FC = () => {
  const { signInWithGoogle, signInWithTestAccount } = useStudio();
  const [email, setEmail] = useState('aisyah@lirikku.my');
  const [password, setPassword] = useState('studio2026');
  const [showPassword, setShowPassword] = useState(false);
  const [pdpaChecked, setPdpaChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; isError: boolean } | null>(null);

  const handleGoogleSignIn = async () => {
    if (!pdpaChecked) {
      setFeedback({
        message: 'Please agree to the PDPA 2010 Privacy Notice before signing in.',
        isError: true,
      });
      return;
    }
    setSubmitting(true);
    setFeedback({ message: 'Connecting to Google Sign-In...', isError: false });
    try {
      await signInWithGoogle();
    } catch {
      setFeedback({
        message: 'Google Sign-In was cancelled or blocked. You can also sign in with a test account below.',
        isError: true,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleTestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setFeedback({
        message: 'Please enter both your email address and password.',
        isError: true,
      });
      return;
    }
    if (!pdpaChecked) {
      setFeedback({
        message: 'Please agree to the PDPA 2010 Privacy Notice to continue.',
        isError: true,
      });
      return;
    }
    setFeedback({ message: 'Signing in to LirikKu Studio...', isError: false });
    signInWithTestAccount(email.trim());
  };

  return (
    <div className="min-h-screen bg-background text-on-background font-body-md text-body-md antialiased selection:bg-primary-container selection:text-on-primary-fixed relative overflow-x-hidden flex items-center justify-center p-margin">
      {/* Calm deep slate-indigo atmospheric background with subtle warm amber ambient glow */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[36rem] h-[36rem] rounded-full bg-primary-container/10 blur-3xl" />
        <div className="absolute -bottom-40 -right-24 w-[28rem] h-[28rem] rounded-full bg-secondary-container/20 blur-3xl" />
        <div className="absolute top-1/3 -left-24 w-[22rem] h-[22rem] rounded-full bg-surface-container-high/40 blur-3xl" />
      </div>

      {/* Centered Frosted-Glass Login Card */}
      <main className="relative z-10 w-full max-w-md">
        <div className="bg-surface-container/75 backdrop-blur-xl border border-outline-variant/40 rounded-xl shadow-2xl p-space-lg sm:p-space-xl">
          {/* Brand Header */}
          <header className="flex flex-col items-center text-center mb-space-lg">
            <div className="w-12 h-12 rounded-xl bg-primary-container/15 border border-primary/30 flex items-center justify-center mb-space-md shadow-sm">
              <span className="material-symbols-outlined material-symbols-filled text-primary text-[26px]">
                music_note
              </span>
            </div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
              LirikKu
            </h1>
            <p className="mt-space-xs font-body-sm text-body-sm text-on-surface-variant max-w-xs">
              One organised place for your lyrics, structure, and musical details
            </p>
          </header>

          {/* Primary Google Sign-In */}
          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-space-sm bg-primary-container hover:bg-primary-fixed-dim active:scale-[0.99] text-on-primary-fixed font-label-lg text-label-lg py-3 px-4 rounded-lg shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface-container cursor-pointer disabled:opacity-60"
          >
            <svg aria-hidden="true" className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
              <path
                d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                fill="currentColor"
              />
            </svg>
            <span>Sign in with Google</span>
          </button>

          {/* Divider */}
          <div className="relative my-space-lg flex items-center" role="separator">
            <div className="flex-grow border-t border-outline-variant/40" />
            <span className="mx-3 shrink-0 font-label-sm text-label-sm text-on-surface-variant">
              or sign in with test account
            </span>
            <div className="flex-grow border-t border-outline-variant/40" />
          </div>

          {/* Email & Password Form */}
          <form className="space-y-space-md" onSubmit={handleTestSubmit} noValidate>
            <div>
              <label
                className="block font-label-md text-label-md text-on-surface mb-space-xs"
                htmlFor="email"
              >
                Email address
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px] pointer-events-none">
                  mail
                </span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aisyah@lirikku.my"
                  className="w-full bg-surface-container-lowest/70 border border-outline-variant/50 rounded-lg pl-10 pr-3.5 py-2.5 font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-space-xs">
                <label
                  className="block font-label-md text-label-md text-on-surface"
                  htmlFor="password"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setFeedback({
                      message:
                        'Use Google Sign-In for cloud sync, or use the pre-filled studio test account (aisyah@lirikku.my).',
                      isError: false,
                    })
                  }
                  className="font-label-sm text-label-sm text-primary hover:text-primary-fixed transition-colors focus:outline-none focus:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px] pointer-events-none">
                  lock
                </span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-surface-container-lowest/70 border border-outline-variant/50 rounded-lg pl-10 pr-10 py-2.5 font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors"
                />
                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-on-surface-variant hover:text-on-surface focus:outline-none focus:ring-1 focus:ring-primary-container transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Malaysia PDPA 2010 Privacy Notice & Required Consent */}
            <div className="bg-surface-container-low/80 border border-outline-variant/30 rounded-lg p-space-md space-y-space-sm">
              <div className="flex items-center gap-space-xs text-primary">
                <span className="material-symbols-outlined text-[16px]">verified_user</span>
                <span className="font-label-md text-label-md">
                  Malaysia PDPA 2010 Privacy Notice
                </span>
              </div>
              <p className="font-label-sm text-label-sm text-on-surface-variant leading-relaxed">
                Your personal profile and songwriting data are processed in accordance with the
                Personal Data Protection Act 2010 (PDPA) solely to provide and secure your LirikKu
                workspace.
              </p>
              <label
                className="flex items-start gap-2.5 pt-space-xs cursor-pointer group"
                htmlFor="pdpa-consent"
              >
                <input
                  id="pdpa-consent"
                  name="pdpa-consent"
                  type="checkbox"
                  checked={pdpaChecked}
                  onChange={(e) => {
                    setPdpaChecked(e.target.checked);
                    if (e.target.checked && feedback?.isError) setFeedback(null);
                  }}
                  required
                  className="mt-0.5 h-4 w-4 rounded border-outline bg-surface-container-lowest text-primary-container accent-primary-container focus:ring-primary-container focus:ring-offset-surface-container cursor-pointer"
                />
                <span className="font-body-sm text-body-sm text-on-surface group-hover:text-primary-fixed transition-colors">
                  I agree to the Privacy Notice and consent to processing of my profile and lyrics
                  data
                </span>
              </label>
            </div>

            {/* Inline Feedback Message */}
            {feedback && (
              <div
                role="alert"
                className={`rounded-lg px-3 py-2 font-label-md text-label-md border ${
                  feedback.isError
                    ? 'bg-error-container/80 text-on-error-container border-error/40'
                    : 'bg-surface-container-highest text-status-completed border-status-completed/40'
                }`}
              >
                {feedback.message}
              </div>
            )}

            {/* Secondary Sign In Button */}
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-space-sm bg-surface-container-high/80 hover:bg-surface-bright border border-outline-variant/50 hover:border-primary/40 text-on-surface font-label-lg text-label-lg py-2.5 px-4 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-container focus:ring-offset-2 focus:ring-offset-surface-container cursor-pointer"
            >
              <span>Sign in</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </form>
        </div>

        {/* Subtle Studio Footer */}
        <p className="mt-space-md text-center font-label-sm text-label-sm text-on-surface-variant/70">
          LirikKu Songwriting Studio · Crafted for Malaysian Songwriters
        </p>
      </main>
    </div>
  );
};
