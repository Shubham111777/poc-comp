// Root Cause Analysis Types

export interface RootCause {
  type: 'PRIMARY' | 'SECONDARY' | 'CONTEXTUAL';
  description: string;
  timestamp: Date;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  score: number; // RCA score (0-100)
  evidence?: {
    metric?: string;
    log?: string;
    trace?: string;
    kubernetes?: string;
  };
}

export interface CorrelatedMetric {
  metric: string;
  trend: 'INCREASE' | 'DECREASE' | 'SPIKE';
  timestamp: Date;
  value: number;
  threshold?: number;
}

export interface LogSignal {
  type: 'ERROR' | 'WARN' | 'PATTERN';
  message: string;
  timestamp: Date;
  source: string;
  count?: number;
}

export interface KubernetesImpact {
  nodeName?: string;
  nodeId?: string;
  clusterName?: string;
  pressure?: {
    cpu: boolean;
    memory: boolean;
    disk: boolean;
  };
  podsAffected?: Array<{
    podName: string;
    namespace: string;
    restartCount: number;
  }>;
}

export interface RCAData {
  serverId?: string;
  serverName?: string;
  nodeId?: string;
  nodeName?: string;
  podId?: string;
  podName?: string;
  clusterId?: string;
  clusterName?: string;
  health: 'CRITICAL' | 'DEGRADED';
  duration: string;
  startedAt: Date;
  primaryCauses: RootCause[];
  secondarySignals: RootCause[];
  contextualSignals?: RootCause[];
  correlatedMetrics: CorrelatedMetric[];
  relatedLogSignals: LogSignal[];
  kubernetesImpact?: KubernetesImpact;
  impact?: {
    podsAffected?: number;
    servicesImpacted?: string[];
    latencyIncrease?: string;
  };
}
