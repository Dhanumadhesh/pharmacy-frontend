import { Component } from 'react';
import { ErrorState } from './States.jsx';

export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    return this.state.error
      ? <ErrorState message="This page could not be displayed." onRetry={() => this.setState({ error: null })} />
      : this.props.children;
  }
}
