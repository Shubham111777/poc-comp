// Infrastructure Monitoring Platform - Type Definitions

// Global Context Types
export type Zone = 'DC-MUMBAI' | 'DC-BANGALORE' | 'DR-SITE' | 'ALL';
export type Environment = 'PROD' | 'UAT' | 'DR' | 'ALL';
export type ServerScope = 'ALL_SERVERS' | 'CRITICAL_ONLY' | 'MY_SERVERS' | 'CUSTOM_GROUP';

// Health Status Types
export type HealthStatus = 'HEALTHY' | 'DEGRADED' | 'CRITICAL';
export type ServerLifecycleState = 'STARTING' | 'STOPPED' | 'RESTARTING' | 'MAINTENANCE' | 'DECOMMISSIONED';
export type ServerReachabilityState = 'UP' | 'RUNNING' | 'DOWN' | 'UNREACHABLE' | 'UNKNOWN';

// Overall Infra Health
export interface OverallInfraHealth {
  status: HealthStatus;
  activeCriticalIssues: number;
  productionImpact: boolean;
  activeIncidents: number;
  lastUpdated: Date;
  platformDataHealth: {
    metrics: 'OK' | 'DELAYED' | 'DEGRADED';
    logs: 'OK' | 'DELAYED' | 'DEGRADED';
    metricsDelayMinutes?: number;
    logsDelayMinutes?: number;
  };
}

// Server Health Summary
export interface ServerHealthSummary {
  healthy: number;
  degraded: number;
  critical: number;
  total: number;
}

// Server Status Breakdown
export interface ServerStatusBreakdown {
  lifecycle: {
    starting: number;
    stopped: number;
    restarting: number;
    maintenance: number;
    decommissioned: number;
  };
  reachability: {
    up: number;
    running: number;
    down: number;
    unreachable: number;
    unknown: number;
  };
}

// Server Downtime
export interface ServerDowntime {
  currentlyDown: number;
  longestOngoingDowntime: {
    serverName: string;
    duration: string; // e.g., "2h 15m"
  } | null;
  totalDowntimeToday: string; // e.g., "5h 30m"
  trend: Array<{
    timestamp: Date;
    downtimeCount: number;
  }>;
}

// Server Metrics Snapshot
export interface MetricSnapshot {
  metric: 'CPU' | 'MEMORY' | 'DISK' | 'NETWORK';
  currentValue: number;
  threshold: number;
  serversAboveThreshold: number;
  trend: Array<{
    timestamp: Date;
    avg: number;
    max: number;
  }>;
}

// Kubernetes Overview
export interface KubernetesOverview {
  clusters: {
    healthy: number;
    degraded: number;
    total: number;
  };
  nodes: {
    total: number;
    underPressure: {
      cpu: number;
      memory: number;
      disk: number;
    };
    notReady: number;
  };
  pods: {
    crashLoopBackOff: number;
    highRestartCount: number;
    total: number;
  };
  podRestartsTrend?: Array<{
    timestamp: Date;
    count: number;
  }>;
}

// Logs Snapshot
export interface LogsSnapshot {
  criticalPatternsDetected: number;
  affectedServers: number;
  errorTypes: {
    oom: number;
    disk: number;
    kernel: number;
  };
  errorRateTrend?: Array<{
    timestamp: Date;
    errorRate: number;
  }>;
}

// Traces Snapshot
export interface TracesSnapshot {
  latencyIncreaseDetected: boolean;
  nodeLevelLatency: {
    current: number;
    previous: number;
    change: number; // percentage
  };
  ingressToPodDelays: {
    detected: boolean;
    affectedNodes: number;
  };
  infraLatencyTrend?: Array<{
    timestamp: Date;
    latency: number;
  }>;
}

// Incident
export type IncidentStatus = 'OPEN' | 'ACKNOWLEDGED' | 'MITIGATED' | 'RESOLVED';
export type IncidentLifecycle = 'Open' | 'Acknowledged' | 'Mitigated' | 'Resolved';

export interface Incident {
  id: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
  impactedComponents: string[];
  duration: string;
  startedAt: Date;
  sources: Array<'METRICS' | 'LOGS' | 'TRACES' | 'KUBERNETES'>;
  status: IncidentStatus;
  blastRadius: {
    serversAffected: number;
    nodesAffected: number;
    podsAffected: number;
    servicesImpacted: string[];
  };
  ownership: {
    assignedTeam: string;
    onCallGroup: string;
    escalationPath: string[];
  };
  acknowledgement?: {
    acknowledgedBy: string;
    acknowledgedAt: Date;
    note?: string;
  };
  suppressed?: boolean;
  suppressedUntil?: Date;
}

// Capacity & Risk
export interface CapacityRisk {
  diskExhaustion: {
    forecastDays: number;
    affectedServers: number;
  } | null;
  memorySaturation: {
    riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
    affectedServers: number;
  } | null;
  cpuCapacity: {
    riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
    forecastDays: number;
  } | null;
  capacityTrend?: Array<{
    timestamp: Date;
    disk: number;
    memory: number;
    cpu: number;
  }>;
}

// Recent Change
export interface RecentChange {
  id: string;
  type: 'SERVER_RESTART' | 'CONFIG_CHANGE' | 'NODE_DRAIN' | 'MAINTENANCE_WINDOW';
  description: string;
  timestamp: Date;
  serverName?: string;
  clusterName?: string;
  changedBy: string;
  source: 'MANUAL' | 'AUTOMATION';
  auditTrail?: {
    userId: string;
    userName: string;
    action: string;
    timestamp: Date;
  };
}

// Server Types
export type OSType = 'Linux' | 'Windows' | 'Other';
export type ServerStatus = 'UP' | 'RUNNING' | 'DOWN' | 'UNREACHABLE' | 'MAINTENANCE' | 'RESTARTING';

export interface Server {
  id: string;
  name: string;
  environment: Environment;
  zone: Zone;
  health: HealthStatus;
  status: ServerStatus;
  osType: OSType;
  ipAddress: string;
  issueSummary?: string;
  downtime?: {
    duration: string;
    since: Date;
  };
  tags: string[];
  groups: string[];
  lastUpdated: Date;
  ownership: {
    ownerTeam: string;
    onCallGroup: string;
    escalationPath: string[];
  };
  dataFreshness: {
    agentStatus: 'OK' | 'DELAYED' | 'DISCONNECTED';
    lastDataReceived: Date;
    delayMinutes?: number;
  };
  linkedKubernetesNode?: {
    nodeId: string;
    nodeName: string;
    clusterId: string;
    clusterName: string;
  };
  hostedServices?: string[];
  hostedPods?: Array<{
    podId: string;
    podName: string;
    namespace: string;
    clusterId: string;
  }>;
}

export interface ServerGroup {
  health: HealthStatus;
  count: number;
  servers: Server[];
  expanded: boolean;
}

export interface ServerHealthDetail {
  reason: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  since: Date;
  impactedComponents: string[];
}

export interface ServerPerformanceMetrics {
  cpu: Array<{ timestamp: Date; value: number }>;
  memory: Array<{ timestamp: Date; value: number }>;
  disk: Array<{ timestamp: Date; value: number }>;
  network: Array<{ timestamp: Date; value: number }>;
}

export interface ServerLogEntry {
  id: string;
  timestamp: Date;
  severity: 'CRITICAL' | 'ERROR' | 'WARN' | 'INFO';
  message: string;
  source: string;
}

export interface ServerEvent {
  id: string;
  timestamp: Date;
  type: 'METRIC_THRESHOLD' | 'LOG_PATTERN' | 'STATUS_CHANGE' | 'KUBERNETES_EVENT';
  description: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  metadata?: Record<string, any>;
}

export interface ServerTrace {
  id: string;
  timestamp: Date;
  latency: number;
  component: 'NODE' | 'DISK' | 'NETWORK';
  details: Record<string, any>;
}

// Kubernetes Types
export interface KubernetesCluster {
  id: string;
  name: string;
  health: HealthStatus;
  zone: Zone;
  environment: Environment;
  nodeCount: number;
  controlPlaneHealth: HealthStatus;
  apiServerLatency: number;
  lastUpdated: Date;
}

export interface KubernetesNode {
  id: string;
  name: string;
  clusterId: string;
  clusterName: string;
  health: HealthStatus;
  status: 'Ready' | 'NotReady';
  pressure: {
    cpu: boolean;
    memory: boolean;
    disk: boolean;
  };
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  podCount: number;
  osImage: string;
  kernelVersion: string;
  lastUpdated: Date;
  ownership?: {
    ownerTeam: string;
    onCallGroup: string;
  };
  linkedServer?: {
    serverId: string;
    serverName: string;
  };
}

export interface KubernetesPod {
  id: string;
  name: string;
  namespace: string;
  clusterId: string;
  clusterName: string;
  nodeId: string;
  nodeName: string;
  status: 'Running' | 'Pending' | 'Failed' | 'CrashLoopBackOff' | 'Unknown';
  restartCount: number;
  cpuUsage: number;
  memoryUsage: number;
  createdAt: Date;
  lastUpdated: Date;
}

export interface KubernetesContainer {
  id: string;
  name: string;
  podId: string;
  podName: string;
  status: 'Running' | 'Waiting' | 'Terminated';
  restartCount: number;
  image: string;
}

// API Response Types
export interface OverviewData {
  overallHealth: OverallInfraHealth;
  serverHealthSummary: ServerHealthSummary;
  serverStatusBreakdown: ServerStatusBreakdown;
  serverDowntime: ServerDowntime;
  metricsSnapshot: MetricSnapshot[];
  kubernetesOverview: KubernetesOverview;
  logsSnapshot: LogsSnapshot;
  tracesSnapshot: TracesSnapshot;
  activeIncidents: Incident[];
  capacityRisk: CapacityRisk;
  recentChanges: RecentChange[];
}

export interface ServersPageData {
  servers: Server[];
  groups: ServerGroup[];
  total: number;
  filtered: number;
}

export interface KubernetesPageData {
  clusters: KubernetesCluster[];
  summary: KubernetesOverview;
}
