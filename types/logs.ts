// Logs Types

export type LogLevel = 'ERROR' | 'WARN' | 'INFO' | 'DEBUG';
export type ErrorType = 'DISK' | 'OOM' | 'NETWORK' | 'AUTH' | 'OTHER';

export interface LogEntry {
  id: string;
  timestamp: Date;
  level: LogLevel;
  component: string;
  host?: string;
  pod?: string;
  container?: string;
  namespace?: string;
  cluster?: string;
  node?: string;
  message: string;
  errorType?: ErrorType;
  raw?: string;
  relatedMetrics?: {
    metric: string;
    timestamp: Date;
    value: number;
  }[];
  relatedTraces?: {
    traceId: string;
    timestamp: Date;
    latency: number;
  }[];
}

export interface LogFilters {
  levels: LogLevel[];
  timeRange: string;
  keyword: string;
  component: string;
  host: string;
  pod: string;
  container: string;
  errorType: ErrorType[];
}

export interface LogAnalytics {
  errorCountTrend: Array<{ timestamp: Date; count: number }>;
  topErrorTypes: Array<{ type: ErrorType; count: number }>;
  topAffectedServers: Array<{ server: string; count: number }>;
  topAffectedPods: Array<{ pod: string; namespace: string; count: number }>;
}
