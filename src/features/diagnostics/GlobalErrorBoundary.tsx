import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { logDiagnostic } from './store';
export class GlobalErrorBoundary extends Component<{ children: ReactNode }, { crashed: boolean }> {
  state = { crashed: false };
  static getDerivedStateFromError() { return { crashed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) {
    const component = info.componentStack?.match(/at\s+(\w+)/)?.[1] || 'App';
    logDiagnostic('Critical', component, error.message);
  }
  render() {
    if (this.state.crashed) return <main data-app-crashed className="min-h-screen flex items-center justify-center p-6"><div className="max-w-md bg-card border border-border rounded-2xl p-8 space-y-4"><h1 className="text-2xl">This screen needs a fresh start</h1><p className="text-sm text-muted-foreground">An unexpected error was recorded. Your saved progress and account records have not been cleared.</p><Button onClick={() => this.setState({ crashed: false })}>Try Again</Button><Button variant="outline" onClick={() => window.location.reload()}>Reload App</Button></div></main>;
    return this.props.children;
  }
}
