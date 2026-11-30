import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected application error.',
    };
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="main-content">
          <div className="panel" role="alert">
            <div className="panel-header">
              <h2>Application Error</h2>
            </div>
            <div className="panel-body">
              <p className="muted-text">{this.state.errorMessage}</p>
            </div>
            <div className="panel-footer">
              <button type="button" className="btn btn-primary" onClick={this.handleReset}>
                Try Again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
