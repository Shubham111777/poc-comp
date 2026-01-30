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

/**
 * Problem-Centric Incident (Dynatrace-style)
 * Groups multiple signals into ONE problem
 */
export interface Problem {
  id: string;
  title: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  status: 'open' | 'investigating' | 'mitigated' | 'resolved';
  startTime: Date;
  lastUpdated: Date;
  resolvedTime?: Date;
  rootCause: string;
  rootCauseConfidence: number; // 0-100
  impactedAPIs: string[];
  impactedServices: string[];
  impactedUsers?: number;
  trafficImpactPercent: number;
  relatedAlerts: string[];
  relatedTraces: string[];
  lifecycle: ProblemLifecycleEvent[];
}

export interface ProblemLifecycleEvent {
  timestamp: Date;
  type: 'detected' | 'alerted' | 'investigating' | 'root_cause_identified' | 'mitigated' | 'resolved';
  description: string;
}

/**
 * Business Impact & Criticality Mapping
 */
export interface BusinessCriticality {
  level: 'critical' | 'high' | 'medium' | 'low';
  businessFlow: string; // e.g., "checkout", "login", "payments"
  revenueImpact: 'high' | 'medium' | 'low';
  userImpact: 'high' | 'medium' | 'low';
  description: string;
}

export interface APIBusinessMapping {
  endpoint: string;
  businessFlow: string;
  criticality: BusinessCriticality;
  trafficVolume: number;
  businessImpactScore: number; // 0-100
  revenuePerRequest?: number; // estimated
}

/**
 * Client / Consumer-Level Analysis
 */
export interface APIClient {
  clientId: string;
  clientName: string;
  clientType: 'web_app' | 'mobile_app' | 'api_key' | 'partner' | 'internal';
  apiKey?: string;
  requestsPerMinute: number;
  errorRatePercent: number;
  p95Latency: number;
  contributionToErrors: number; // percentage
  contributionToLatency: number; // percentage
  isNoisyNeighbor: boolean;
  firstSeen: Date;
  lastSeen: Date;
}

export interface ClientAnalysis {
  endpoint: string;
  totalClients: number;
  topClients: APIClient[];
  noisyNeighbors: APIClient[];
  clientSpecificIssues: ClientIssue[];
}

export interface ClientIssue {
  clientId: string;
  issueType: 'high_error_rate' | 'high_latency' | 'abnormal_pattern' | 'quota_exceeded';
  description: string;
  impact: number; // requests affected
  firstSeen: Date;
}

/**
 * Zone / Region Impact Analysis
 */
export interface ZoneImpact {
  zone: Zone;
  requestsPerMinute: number;
  errorRatePercent: number;
  p95Latency: number;
  impactedRequestsPercent: number;
  isIsolated: boolean; // true if issue is only in this zone
  blastRadius: {
    affectedEndpoints: string[];
    affectedServices: string[];
    affectedServers: number;
  };
}

export interface ZoneAnalysis {
  globalImpact: {
    requestsPerMinute: number;
    errorRatePercent: number;
    p95Latency: number;
  };
  zoneBreakdown: ZoneImpact[];
  isolatedZones: Zone[]; // zones with issues not seen elsewhere
  multiZoneIssues: string[]; // issues affecting multiple zones
}

/**
 * Change Intelligence
 */
export type ChangeType = 'deployment' | 'config_change' | 'infrastructure_change' | 'feature_flag' | 'database_migration';

export interface Change {
  id: string;
  type: ChangeType;
  description: string;
  timestamp: Date;
  service: string;
  environment: Environment;
  zone: Zone;
  version?: string;
  author: string;
  changeDetails: Record<string, any>;
  correlationScore?: number; // 0-100, how likely this change caused issues
  relatedProblems: string[];
  relatedAnomalies: string[];
}

export interface ChangeIntelligence {
  recentChanges: Change[];
  changesCorrelatedWithIssues: Change[];
  deploymentMarkers: Change[];
  configChanges: Change[];
  infrastructureChanges: Change[];
  timeWindow: {
    start: Date;
    end: Date;
  };
}

/**
 * Unified Incident Timeline
 */
export interface IncidentTimelineEvent {
  timestamp: Date;
  type: 'deployment' | 'metric_deviation' | 'error_spike' | 'sla_breach' | 'alert' | 'investigation' | 'mitigation' | 'resolution';
  title: string;
  description: string;
  severity?: 'critical' | 'high' | 'medium' | 'low';
  relatedEntity?: {
    type: 'api' | 'service' | 'server' | 'deployment' | 'alert';
    id: string;
    name: string;
  };
}

export interface UnifiedIncidentTimeline {
  problemId: string;
  events: IncidentTimelineEvent[];
  startTime: Date;
  endTime?: Date;
  duration?: number; // minutes
}

/**
 * Alert Deduplication & Noise Reduction
 */
export interface Alert {
  id: string;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  status: 'firing' | 'resolved' | 'suppressed';
  timestamp: Date;
  endpoint?: string;
  service?: string;
  metric: string;
  threshold: number;
  currentValue: number;
  isDuplicate: boolean;
  groupedInto?: string; // problem ID
  isSymptom: boolean; // true if this is a symptom, not root cause
  rootCauseAlert?: string; // alert ID of root cause
}

export interface AlertGrouping {
  problemId: string;
  rootCauseAlert: string;
  symptomAlerts: string[];
  totalAlerts: number;
  deduplicationRatio: number; // e.g., 10 alerts → 1 problem = 0.1
}

export interface AlertDeduplication {
  totalAlerts: number;
  uniqueProblems: number;
  deduplicationRatio: number;
  groupedAlerts: AlertGrouping[];
  suppressedAlerts: Alert[];
}

/**
 * API Contract & Schema Awareness
 */
export interface APIContract {
  endpoint: string;
  httpMethod: string;
  requestSchema?: Record<string, any>;
  responseSchema?: Record<string, any>;
  lastSchemaChange?: Date;
  schemaVersion: string;
}

export interface SchemaChange {
  endpoint: string;
  changeType: 'request_schema' | 'response_schema' | 'payload_size' | 'status_code';
  timestamp: Date;
  before: any;
  after: any;
  breaking: boolean;
  impact: 'high' | 'medium' | 'low';
}

export interface APIContractAnalysis {
  endpoint: string;
  contract: APIContract;
  recentChanges: SchemaChange[];
  payloadSizeTrend: {
    timestamp: Date;
    avgSize: number; // bytes
    p95Size: number;
    p99Size: number;
  }[];
  responseSizeAnomaly?: {
    detected: boolean;
    deviation: number; // percentage
    timestamp: Date;
  };
  backwardCompatibilityRisks: SchemaChange[];
}

/**
 * API Security Signals
 */
export type SecuritySignalType = 'auth_anomaly' | 'abnormal_pattern' | 'payload_anomaly' | 'suspicious_client' | 'rate_limit_abuse' | 'injection_attempt';

export interface SecuritySignal {
  id: string;
  type: SecuritySignalType;
  severity: 'critical' | 'high' | 'medium' | 'low';
  timestamp: Date;
  endpoint: string;
  clientId?: string;
  description: string;
  indicators: string[];
  requestCount: number;
  blocked: boolean;
  falsePositive: boolean;
}

export interface APISecurityAnalysis {
  endpoint: string;
  recentSignals: SecuritySignal[];
  signalTrend: {
    timestamp: Date;
    count: number;
    types: SecuritySignalType[];
  }[];
  topThreats: SecuritySignal[];
  blockedRequests: number;
  suspiciousClients: string[];
}

/**
 * Guided Investigation Workflow
 */
export interface InvestigationStep {
  stepNumber: number;
  title: string;
  description: string;
  action: string;
  completed: boolean;
  result?: string;
  nextSteps?: string[];
}

export interface GuidedWorkflow {
  problemId: string;
  currentStep: number;
  steps: InvestigationStep[];
  estimatedTimeRemaining: number; // minutes
  recommendations: string[];
}

/**
 * Auto-Remediation (Future Scope)
 */
export interface RemediationAction {
  id: string;
  type: 'autoscaling' | 'feature_flag_rollback' | 'traffic_throttling' | 'kill_switch' | 'circuit_breaker';
  description: string;
  conditions: string[];
  status: 'enabled' | 'disabled' | 'testing';
  successRate?: number; // 0-100
  lastExecuted?: Date;
}

export interface AutoRemediation {
  enabled: boolean;
  availableActions: RemediationAction[];
  recentExecutions: {
    actionId: string;
    timestamp: Date;
    triggeredBy: string;
    result: 'success' | 'failure' | 'partial';
    details: string;
  }[];
  futureEnhancements: string[];
}
