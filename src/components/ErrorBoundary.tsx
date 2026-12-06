import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let message = error?.message || 'An unexpected studio error occurred.';
    try {
      const parsed = JSON.parse(message);
      if (parsed?.error && parsed?.operationType) {
        message = `Firestore ${parsed.operationType} error on ${parsed.path || 'database'}: ${parsed.error}`;
      }
    } catch {
      // Plain error string
    }
    return { hasError: true, message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen studio-ambient flex items-center justify-center p-6">
          <div className="glass-panel rounded-xl max-w-lg w-full p-8 space-y-4 text-center">
            <div className="w-12 h-12 mx-auto rounded-xl bg-error-container/40 border border-error/40 flex items-center justify-center text-error">
              <span className="material-symbols-outlined text-[26px]">error</span>
            </div>
            <h1 className="font-headline-md text-headline-md text-on-surface">
              Studio Session Interrupted
            </h1>
            <p className="font-body-sm text-body-sm text-on-surface-variant break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-primary-container text-on-primary-fixed font-label-lg text-label-lg hover:bg-primary transition-colors"
            >
              Reload Studio
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
