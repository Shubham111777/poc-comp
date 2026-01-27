// API Interface Definitions for Infrastructure Monitoring Platform
// These interfaces define the expected contracts for backend APIs

import { OverviewData } from './infra';

/**
 * Base API Response wrapper
 */
export interface ApiResponse<T> {
  data: T;
  timestamp: Date;
  status: 'success' | 'error';
  error?: string;
}

/**
 * Overview API Endpoint
 * GET /api/infrastructure/overview
 * 
 * Query Parameters:
 * - zone: Zone (DC-MUMBAI, DC-BANGALORE, DR-SITE, ALL)
 * - environment: Environment (PROD, UAT, DR, ALL)
 * - serverScope: ServerScope (ALL_SERVERS, CRITICAL_ONLY, MY_SERVERS, CUSTOM_GROUP)
 * - customGroupId?: string (required if serverScope is CUSTOM_GROUP)
 */
export interface OverviewApiResponse extends ApiResponse<OverviewData> {}

/**
 * Server Health Summary API
 * GET /api/infrastructure/servers/health-summary
 */
export interface ServerHealthSummaryApiResponse extends ApiResponse<OverviewData['serverHealthSummary']> {}

/**
 * Server Status Breakdown API
 * GET /api/infrastructure/servers/status-breakdown
 */
export interface ServerStatusBreakdownApiResponse extends ApiResponse<OverviewData['serverStatusBreakdown']> {}

/**
 * Server Downtime API
 * GET /api/infrastructure/servers/downtime
 */
export interface ServerDowntimeApiResponse extends ApiResponse<OverviewData['serverDowntime']> {}

/**
 * Metrics Snapshot API
 * GET /api/infrastructure/servers/metrics-snapshot
 * 
 * Query Parameters:
 * - metrics?: string[] (comma-separated: CPU, MEMORY, DISK, NETWORK)
 * - timeRange?: string (1h, 24h, 7d)
 */
export interface MetricsSnapshotApiResponse extends ApiResponse<OverviewData['metricsSnapshot']> {}

/**
 * Kubernetes Overview API
 * GET /api/infrastructure/kubernetes/overview
 */
export interface KubernetesOverviewApiResponse extends ApiResponse<OverviewData['kubernetesOverview']> {}

/**
 * Logs Snapshot API
 * GET /api/infrastructure/logs/snapshot
 * 
 * Query Parameters:
 * - timeRange?: string (1h, 24h, 7d)
 * - severity?: string (CRITICAL, HIGH, MEDIUM, LOW)
 */
export interface LogsSnapshotApiResponse extends ApiResponse<OverviewData['logsSnapshot']> {}

/**
 * Traces Snapshot API
 * GET /api/infrastructure/traces/snapshot
 * 
 * Query Parameters:
 * - timeRange?: string (1h, 24h, 7d)
 * - level?: string (NODE, POD, INGRESS)
 */
export interface TracesSnapshotApiResponse extends ApiResponse<OverviewData['tracesSnapshot']> {}

/**
 * Active Incidents API
 * GET /api/operations/incidents/active
 * 
 * Query Parameters:
 * - limit?: number (default: 3)
 * - severity?: string (CRITICAL, HIGH, MEDIUM, LOW)
 */
export interface ActiveIncidentsApiResponse extends ApiResponse<OverviewData['activeIncidents']> {}

/**
 * Capacity Risk API
 * GET /api/operations/capacity/risk
 * 
 * Query Parameters:
 * - forecastDays?: number (default: 30)
 */
export interface CapacityRiskApiResponse extends ApiResponse<OverviewData['capacityRisk']> {}

/**
 * Recent Changes API
 * GET /api/operations/changes/recent
 * 
 * Query Parameters:
 * - hours?: number (default: 24)
 * - limit?: number (default: 10)
 */
export interface RecentChangesApiResponse extends ApiResponse<OverviewData['recentChanges']> {}

/**
 * Global Search API
 * GET /api/search
 * 
 * Query Parameters:
 * - q: string (search query)
 * - type?: string[] (SERVER, IP, NODE, POD)
 * - zone?: Zone
 * - environment?: Environment
 */
export interface GlobalSearchResult {
  type: 'SERVER' | 'IP' | 'NODE' | 'POD';
  id: string;
  name: string;
  zone: string;
  environment: string;
  status?: string;
  metadata?: Record<string, any>;
}

export interface GlobalSearchApiResponse extends ApiResponse<GlobalSearchResult[]> {}
