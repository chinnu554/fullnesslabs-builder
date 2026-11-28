import { Component } from 'react';
import Button from '../ui/Button';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-bg-primary p-6 text-center">
          <h1 className="font-heading text-2xl font-bold text-text-primary">
            Something went wrong
          </h1>
          <p className="mt-2 max-w-md text-sm text-text-secondary">
            An unexpected interface error occurred. Reload the page to continue.
          </p>
          <Button className="mt-6" onClick={() => window.location.reload()}>
            Reload Application
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
