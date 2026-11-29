import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application error boundary caught:', error, errorInfo);
  }

  render() {
    const { error } = this.state;
    if (!error) {
      return this.props.children;
    }

    let friendlyMessage = error.message;
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed.error) {
        friendlyMessage = parsed.error;
      }
    } catch {
      // Plain error message
    }

    const isQuotaError = friendlyMessage.toLowerCase().includes('quota exceeded');

    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h1 className="text-lg font-semibold text-slate-900">
            Something went wrong
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isQuotaError
              ? 'Your daily Firestore free-tier quota has been reached. Quota resets tomorrow, or you can upgrade your Firebase plan in the Firebase Console.'
              : friendlyMessage}
          </p>
          <div className="pt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors"
            >
              Reload app
            </button>
          </div>
        </div>
      </div>
    );
  }
}
