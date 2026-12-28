import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props { children: ReactNode; onReset?: () => void }
interface State { error: Error | null }

/** Shows a recovery screen instead of a blank page if a view crashes. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('View crashed:', error, info.componentStack);
  }

  private reset = () => {
    this.setState({ error: null });
    this.props.onReset?.();
  };

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" style={{ background: '#fff', border: '1px solid #F5C6BE', borderRadius: 10, padding: 24, maxWidth: 520, margin: '40px auto', textAlign: 'center' }}>
        <div style={{ fontSize: 17, fontWeight: 700, color: '#C0392B', marginBottom: 8 }}>This screen hit a problem</div>
        <p style={{ fontSize: 13, color: '#555', marginBottom: 16, lineHeight: 1.6 }}>
          The rest of the app still works. Try again, or go back to the dashboard.
        </p>
        <button onClick={this.reset} style={{ background: '#C0392B', color: '#fff', border: 'none', borderRadius: 8, padding: '0 20px', minHeight: 44, fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>
          Back to dashboard
        </button>
      </div>
    );
  }
}
