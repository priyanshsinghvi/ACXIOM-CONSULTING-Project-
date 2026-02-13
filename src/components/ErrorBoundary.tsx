import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
    children?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        // Log to console for development
        console.error('Uncaught error:', error, errorInfo);

        // TODO: Send to error tracking service (e.g., Sentry, LogRocket)
        // Example: errorTracker.captureException(error, { extra: errorInfo });
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg shadow-lg p-6 max-w-lg w-full">
                        <h1 className="text-xl font-bold text-red-600 mb-4">Something went wrong</h1>
                        <div className="bg-red-50 border border-red-200 rounded p-4 mb-4">
                            <pre className="text-sm text-red-800 whitespace-pre-wrap font-mono">
                                {this.state.error?.message}
                            </pre>
                        </div>
                        <p className="text-gray-600 text-sm">
                            Please check the browser console for more details.
                        </p>
                        <button
                            onClick={() => window.location.reload()}
                            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                        >
                            Reload Page
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
