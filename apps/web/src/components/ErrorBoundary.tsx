import { Component, ReactNode } from "react";

interface Props { children: ReactNode; fallback?: ReactNode }
interface State { hasError: boolean; error?: Error }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: undefined };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback as ReactNode;
      return (
        <div style={{ padding: 24, color: "#c62828", border: "1px solid #c62828", background: "#fdf0f0" }}>
          Something went wrong. <button onClick={() => this.setState({ hasError: false, error: undefined })} style={{ marginLeft: 8, background: "none", border: "none", color: "var(--accent-safety)", cursor: "pointer", fontWeight: 600 }}>Retry</button>
        </div>
      );
    }
    return this.props.children;
  }
}
