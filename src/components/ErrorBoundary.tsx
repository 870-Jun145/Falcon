import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected application error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled error caught by ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-paper-50 px-6">
          <div className="max-w-lg w-full bg-white border border-paper-200 p-8">
            <p className="text-xs font-medium tracking-widest uppercase text-civic-800 mb-3">
              Application Notice
            </p>
            <h1 className="text-2xl font-serif font-semibold text-ink-900 mb-3">
              Something interrupted this view
            </h1>
            <p className="text-sm text-ink-500 leading-relaxed mb-6">
              {this.state.errorMessage.includes('Missing or insufficient permissions')
                ? 'Your account does not currently have permission to access this section. Please sign in with an authorized account or return home.'
                : this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.hash = '';
                window.location.reload();
              }}
              className="px-5 py-2.5 text-sm font-medium bg-civic-800 text-white hover:bg-civic-900 transition-colors cursor-pointer"
            >
              Reload Homepage
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
