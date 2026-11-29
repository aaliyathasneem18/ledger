interface SignInViewProps {
  onSignIn: () => void;
  isSigningIn: boolean;
  authError: string | null;
}

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function SignInView({ onSignIn, isSigningIn, authError }: SignInViewProps) {
  return (
    <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex items-center justify-center">
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
          Save your expenses across every session
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
          Sign in with your Google account to store your expense ledger securely in Firestore, track category breakdowns, and get personalized saving advice from Gemini.
        </p>

        <div className="mt-6 pt-6 border-t border-slate-200 space-y-3 text-sm text-slate-600">
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono text-xs text-emerald-700 font-semibold">01</span>
            <span>Log expenses by amount, category, and optional notes.</span>
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono text-xs text-emerald-700 font-semibold">02</span>
            <span>Automatic real-time sync backed by your private Firestore ledger.</span>
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono text-xs text-emerald-700 font-semibold">03</span>
            <span>Click Get advice anytime for Gemini-powered saving tips.</span>
          </div>
        </div>

        {authError && (
          <div
            role="alert"
            className="mt-6 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
          >
            {authError}
          </div>
        )}

        <div className="mt-8">
          <button
            type="button"
            onClick={onSignIn}
            disabled={isSigningIn}
            className="w-full h-11 px-5 inline-flex items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-900 hover:bg-slate-50 disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
          >
            <GoogleIcon />
            <span>{isSigningIn ? 'Signing in...' : 'Sign in with Google'}</span>
          </button>
        </div>
      </div>
    </main>
  );
}
