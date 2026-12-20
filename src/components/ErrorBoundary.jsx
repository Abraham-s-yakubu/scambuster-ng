import React from 'react';

const STORAGE_KEYS = ['scambuster_ng_stats_v1', 'scambuster_ng_tutorial_seen_v1'];

/**
 * Last-resort safety net: if rendering throws (for example because of corrupted
 * saved data), show a friendly message with a way to recover instead of a blank page.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('ScamBuster NG crashed:', error, info?.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetAndReload = () => {
    try {
      STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch {
      // Storage may be unavailable; reloading is still worth trying.
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex min-h-screen items-center justify-center bg-parchment p-4 text-ink">
        <div
          role="alert"
          className="w-full max-w-md border-2 border-ink bg-white p-6 shadow-brutal-6"
        >
          <h1 className="font-serif text-2xl font-bold">Something went wrong</h1>
          <p className="mt-2 text-sm text-neutral-700">
            ScamBuster NG hit an unexpected problem. Reloading usually fixes it. If it
            keeps happening, reset your saved progress and try again.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={this.handleReload}
              className="border-2 border-ink bg-acid px-4 py-2 font-mono text-xs font-bold uppercase shadow-brutal-3"
            >
              Reload
            </button>
            <button
              type="button"
              onClick={this.handleResetAndReload}
              className="border-2 border-ink bg-white px-4 py-2 font-mono text-xs font-bold uppercase shadow-brutal-3"
            >
              Reset progress &amp; reload
            </button>
          </div>
        </div>
      </div>
    );
  }
}
