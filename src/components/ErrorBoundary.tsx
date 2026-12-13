import React from 'react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-zinc-900 border border-zinc-800 rounded-xl p-8 space-y-4">
            <h2 className="text-xl font-bold text-orange-500">Application Error</h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              We encountered an error while syncing data. Please refresh the page or check your permissions.
            </p>
            <pre className="text-xs font-mono bg-zinc-950 border border-zinc-800 rounded-lg p-3 overflow-auto max-h-40 text-zinc-400">
              {this.state.errorMessage}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
