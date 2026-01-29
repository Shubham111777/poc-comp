// API Observability Types - Request-level data model
// All aggregations are REQUEST-WEIGHTED

export type Zone = 'DC-MUMBAI' | 'DC-BANGALORE' | 'DR-SITE' | 'ALL';
export type Environment = 'PROD' | 'STAGING' | 'UAT' | 'DEV' | 'ALL';
export type HealthStatus = 'healthy' | 'degraded' | 'critical';
export type TrendDirection = 'up' | 'down' | 'flat';

/**
 * Atomic unit: A single API request
 */
export interface APIRequest {
  traceId: string;
  apiEndpoint: string;
  httpMethod: string;
  statusCode: number;
  duration: number; // milliseconds
  timestamp: Date;
  zone: Zone;
  environment: Environment;
  service: string;
  server: string;
  errorType?: string;
  errorMessage?: string;
  dependencies: RequestDependency[];
  serverContext?: ServerContext;
}

/**
 * Dependency information for a request
 */
export interface RequestDependency {
  type: 'database' | 'external_api' | 'queue' | 'cache' | 'internal_service';
  name: string;
  duration: number;
  statusCode?: number;
  error?: string;
}

/**
 * Server context at request time
 */
export interface ServerContext {
  cpuUsage: number; // percentage
  memoryUsage: number; // percentage
  threadPoolSaturation: number; // percentage
  timestamp: Date;
}

/**
 * Global API Health Score (0-100)
 */
export interface GlobalAPIHealthScore {
  score: number;
  status: HealthStatus;
  factors: {
    slaBreaches: number;
    p95LatencyDeviation: number; // percentage deviation from baseline
    errorRateAnomaly: number; // percentage deviation from baseline
    impactedRequestsPercent: number; // percentage of requests impacted
  };
  lastUpdated: Date;
}

/**
 * Real-Time Impact Summary
 */
export interface RealTimeImpactSummary {
  requestsPerMinute: number;
  impactedRequestsPercent: number;
  errorRatePercent: number;
  p95Latency: number; // milliseconds
  timestamp: Date;
}

/**
 * SLA/SLO Summary
 */
export interface SLASummary {
  slaTarget: number; // percentage (e.g., 99.9)
  currentCompliance: number; // percentage
  errorBudgetRemaining: number; // percentage
  activeBreach: boolean;
  breachDetails?: {
    startTime: Date;
    duration: number; // minutes
    affectedEndpoints: string[];
  };
}

/**
 * API Endpoint Hotspot (for Monitoring Tab)
 */
export interface APIEndpointHotspot {
  endpoint: string;
  httpMethod: string;
  healthStatus: HealthStatus;
  p50Latency: number;
  p95Latency: number;
  p99Latency: number;
  errorRatePercent: number;
  trafficImpact: number; // request-weighted impact score
  trend: TrendDirection;
  baselineComparison: {
    p95LatencyDeviation: number; // percentage
    errorRateDeviation: number; // percentage
  };
}

/**
 * Percentile Metrics
 */
export interface PercentileMetrics {
  p50: number;
  p95: number;
  p99: number;
  min: number;
  max: number;
  requestCount: number;
}

/**
 * Baseline Data (time-of-day and day-of-week aware)
 */
export interface Baseline {
  hourOfDay: number; // 0-23
  dayOfWeek: number; // 0-6 (Sunday = 0)
  p50Latency: number;
  p95Latency: number;
  p99Latency: number;
  errorRate: number;
  requestVolume: number;
}

/**
 * Error Intelligence
 */
export interface ErrorGroup {
  exceptionType: string;
  message: string;
  statusCode: number;
  count: number;
  contributionPercent: number;
  firstSeen: Date;
  lastSeen: Date;
  affectedEndpoints: string[];
}

/**
 * Dependency Contribution (for an API endpoint)
 */
export interface DependencyContribution {
  endpoint: string;
  appProcessingTime: number; // milliseconds
  databaseTime: number;
  externalServiceTime: number;
  queueWaitTime: number;
  totalTime: number;
}

/**
 * API Inventory Item (for API List Tab)
 */
export interface APIInventoryItem {
  name: string;
  endpoint: string;
  service: string;
  owner: string;
  runtime: string;
  lastSeen: Date;
  trafficLast24h: number; // request count
  slaDefined: boolean;
  currentHealth: HealthStatus;
  isNewlyDiscovered?: boolean;
  isUnused?: boolean; // no traffic in last 7 days
}

/**
 * Trace Summary (for TRA page)
 */
export interface TraceSummary {
  traceId: string;
  apiName: string;
  endpoint: string;
  httpMethod: string;
  status: number;
  totalDuration: number; // milliseconds
  timestamp: Date;
  servers: string[];
  zone: Zone;
  environment: Environment;
  service: string;
}

/**
 * Execution Step (for Timeline)
 */
export interface ExecutionStep {
  step: string;
  timestamp: Date;
  duration: number; // milliseconds
  type: 'request_received' | 'internal_call' | 'db_query' | 'external_api' | 'wait' | 'response';
  status: 'success' | 'error' | 'slow';
  details?: string;
  dependency?: RequestDependency;
}

/**
 * Root Cause Analysis
 */
export interface RootCauseAnalysis {
  whatFailed: string;
  whereFailed: string;
  whyFailed: string;
  whatChanged?: string;
  confidence: number; // 0-100
  relatedTraces: string[];
}

/**
 * Dependency Tree Node
 */
export interface DependencyTreeNode {
  name: string;
  type: 'client' | 'gateway' | 'service' | 'database' | 'external_api' | 'queue';
  timeSpent: number; // milliseconds
  error?: string;
  children: DependencyTreeNode[];
}

/**
 * Log Entry (for preview)
 */
export interface LogEntry {
  timestamp: Date;
  level: 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL';
  message: string;
  traceId: string;
  service: string;
  server: string;
  metadata?: Record<string, any>;
}

/**
 * Filter Criteria
 */
export interface APIObservabilityFilters {
  zone?: Zone;
  environment?: Environment;
  service?: string;
  server?: string;
  timeRange: '1h' | '24h' | '7d' | '30d';
  endpoint?: string;
}
