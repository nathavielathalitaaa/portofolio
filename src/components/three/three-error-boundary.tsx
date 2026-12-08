"use client";

import React from "react";

interface ThreeErrorBoundaryProps {
  children: React.ReactNode;
}

interface ThreeErrorBoundaryState {
  hasError: boolean;
}

/**
 * Prevents WebGL context creation or shader failures from crashing the page.
 */
export class ThreeErrorBoundary extends React.Component<
  ThreeErrorBoundaryProps,
  ThreeErrorBoundaryState
> {
  state: ThreeErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ThreeErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn("3D scene unavailable:", error.message);
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}
