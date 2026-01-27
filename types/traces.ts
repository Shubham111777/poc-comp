// Traces Types

export type TraceStatus = 'SUCCESS' | 'ERROR' | 'TIMEOUT';
export type ComponentType = 'INGRESS' | 'LOAD_BALANCER' | 'NODE' | 'POD' | 'CONTAINER' | 'SERVICE';

export interface TraceSpan {
  id: string;
  name: string;
  component: ComponentType;
  startTime: Date;
  duration: number; // milliseconds
  status: TraceStatus;
  error?: string;
  metadata?: Record<string, any>;
}

export interface Trace {
  id: string;
  startTime: Date;
  duration: number; // milliseconds
  status: TraceStatus;
  path: string; // e.g., "Ingress → Node → Pod → Container"
  spans: TraceSpan[];
  serverId?: string;
  nodeId?: string;
  podId?: string;
  containerId?: string;
  clusterId?: string;
  relatedLogs?: Array<{
    logId: string;
    timestamp: Date;
    message: string;
  }>;
  relatedMetrics?: Array<{
    metric: string;
    timestamp: Date;
    value: number;
  }>;
}

export interface TraceFilters {
  latencyMin?: number;
  latencyMax?: number;
  status: TraceStatus[];
  componentType: ComponentType[];
  durationMin?: number;
  durationMax?: number;
  keyword: string;
}

export interface TraceAnalytics {
  latencyDistribution: Array<{ range: string; count: number }>;
  topSlowComponents: Array<{ component: ComponentType; avgLatency: number; count: number }>;
  errorRateTrend: Array<{ timestamp: Date; errorRate: number }>;
}
