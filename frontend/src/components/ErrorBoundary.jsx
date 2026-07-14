import React from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="my-8 p-8 bg-white border border-rose-200 rounded-2xl shadow-sm text-center max-w-xl mx-auto animate-in fade-in duration-300">
          <div className="inline-flex items-center justify-center p-3 bg-rose-50 rounded-full text-rose-500 mb-4">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">Something went wrong</h3>
          <p className="text-slate-600 mb-6 text-sm">
            We encountered an unexpected error while loading this section.
          </p>
          {this.state.error && (
            <div className="mb-6 p-3 bg-slate-50 border border-slate-100 rounded-lg text-left text-xs font-mono text-slate-500 max-h-[120px] overflow-auto">
              {this.state.error.toString()}
            </div>
          )}
          <button
            onClick={this.handleReset}
            className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-lg transition-colors cursor-pointer"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Reload Application
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
