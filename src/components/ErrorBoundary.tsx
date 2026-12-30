import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { TriangleAlert } from 'lucide-react';
import { Button } from './ui/Button';
import { EmptyState } from './ui/Details';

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
      <div role="alert">
        <EmptyState icon={TriangleAlert} title="This screen hit a problem" hint="The rest of the app still works. Try again, or go back to the dashboard."
          action={<Button variant="primary" onClick={this.reset}>Back to dashboard</Button>} />
      </div>
    );
  }
}
