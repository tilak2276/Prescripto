import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("UI ErrorBoundary caught:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 gap-4">
          <h1 className="text-2xl font-semibold text-gray-800">
            Something went wrong
          </h1>
          <p className="text-sm text-gray-500 max-w-md">
            An unexpected rendering error occurred. Refresh the page or head
            back to the homepage.
          </p>
          <button
            type="button"
            onClick={() => window.location.assign("/")}
            className="bg-primary text-white px-6 py-2.5 rounded-full text-sm font-medium hover:opacity-90 transition"
          >
            Back to Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
