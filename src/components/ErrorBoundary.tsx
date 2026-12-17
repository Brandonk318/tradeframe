import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  message: string
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected render error' }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error captured in boundary state for recovery UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="st-error">
          <h2>Something went wrong rendering this view.</h2>
          <p>{this.state.message}</p>
          <button
            type="button"
            className="st-btn st-btn-primary"
            onClick={() => {
              this.setState({ hasError: false, message: '' })
              window.location.hash = ''
              window.location.reload()
            }}
          >
            Reload Workspace
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
