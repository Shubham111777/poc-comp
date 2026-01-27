'use client';

import { useState, useEffect } from 'react';
import { useInfra } from '../contexts/InfraContext';
import { useRCAPanel } from '../contexts/RCAPanelContext';
import { OverviewData } from '@/types/infra';
import OverallHealthStrip from '../overview/OverallHealthStrip';
import ServerHealthSummary from '../overview/ServerHealthSummary';
import ServerStatusBreakdown from '../overview/ServerStatusBreakdown';
import ServerDowntimeSection from '../overview/ServerDowntimeSection';
import MetricsSnapshot from '../overview/MetricsSnapshot';
import KubernetesOverview from '../overview/KubernetesOverview';
import LogsSnapshot from '../overview/LogsSnapshot';
import TracesSnapshot from '../overview/TracesSnapshot';
import ActiveIncidents from '../overview/ActiveIncidents';
import CapacityRisk from '../overview/CapacityRisk';
import RecentChanges from '../overview/RecentChanges';
import RCAPanel from '../rca/RCAPanel';

// Mock data generator - Replace with actual API calls
function generateMockData(): OverviewData {
  const now = new Date();
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  
  return {
    overallHealth: {
      status: 'DEGRADED',
      activeCriticalIssues: 4,
      productionImpact: true,
      activeIncidents: 3,
      lastUpdated: now,
      platformDataHealth: {
        metrics: 'OK',
        logs: 'DELAYED',
        logsDelayMinutes: 5,
      },
    },
    serverHealthSummary: {
      healthy: 482,
      degraded: 14,
      critical: 4,
      total: 500,
    },
    serverStatusBreakdown: {
      lifecycle: {
        starting: 2,
        stopped: 1,
        restarting: 3,
        maintenance: 5,
        decommissioned: 0,
      },
      reachability: {
        up: 490,
        running: 485,
        down: 4,
        unreachable: 6,
        unknown: 5,
      },
    },
    serverDowntime: {
      currentlyDown: 4,
      longestOngoingDowntime: {
        serverName: 'prod-web-03',
        duration: '2h 15m',
      },
      totalDowntimeToday: '5h 30m',
      trend: Array.from({ length: 24 }, (_, i) => ({
        timestamp: new Date(now.getTime() - (23 - i) * 60 * 60 * 1000),
        downtimeCount: Math.floor(Math.random() * 10) + 2,
      })),
    },
    metricsSnapshot: [
      {
        metric: 'CPU',
        currentValue: 72,
        threshold: 80,
        serversAboveThreshold: 45,
        trend: Array.from({ length: 12 }, (_, i) => ({
          timestamp: new Date(now.getTime() - (11 - i) * 5 * 60 * 1000),
          avg: 65 + Math.random() * 15,
          max: 75 + Math.random() * 20,
        })),
      },
      {
        metric: 'MEMORY',
        currentValue: 68,
        threshold: 85,
        serversAboveThreshold: 32,
        trend: Array.from({ length: 12 }, (_, i) => ({
          timestamp: new Date(now.getTime() - (11 - i) * 5 * 60 * 1000),
          avg: 60 + Math.random() * 20,
          max: 70 + Math.random() * 25,
        })),
      },
      {
        metric: 'DISK',
        currentValue: 78,
        threshold: 90,
        serversAboveThreshold: 28,
        trend: Array.from({ length: 12 }, (_, i) => ({
          timestamp: new Date(now.getTime() - (11 - i) * 5 * 60 * 1000),
          avg: 70 + Math.random() * 15,
          max: 80 + Math.random() * 20,
        })),
      },
      {
        metric: 'NETWORK',
        currentValue: 45,
        threshold: 80,
        serversAboveThreshold: 12,
        trend: Array.from({ length: 12 }, (_, i) => ({
          timestamp: new Date(now.getTime() - (11 - i) * 5 * 60 * 1000),
          avg: 40 + Math.random() * 15,
          max: 50 + Math.random() * 20,
        })),
      },
    ],
    kubernetesOverview: {
      clusters: {
        healthy: 8,
        degraded: 2,
        total: 10,
      },
      nodes: {
        total: 120,
        underPressure: {
          cpu: 5,
          memory: 8,
          disk: 3,
        },
        notReady: 2,
      },
      pods: {
        crashLoopBackOff: 3,
        highRestartCount: 12,
        total: 850,
      },
      podRestartsTrend: Array.from({ length: 24 }, (_, i) => ({
        timestamp: new Date(now.getTime() - (23 - i) * 60 * 60 * 1000),
        count: Math.floor(Math.random() * 20) + 5,
      })),
    },
    logsSnapshot: {
      criticalPatternsDetected: 8,
      affectedServers: 12,
      errorTypes: {
        oom: 3,
        disk: 4,
        kernel: 1,
      },
      errorRateTrend: Array.from({ length: 12 }, (_, i) => ({
        timestamp: new Date(now.getTime() - (11 - i) * 5 * 60 * 1000),
        errorRate: Math.random() * 100,
      })),
    },
    tracesSnapshot: {
      latencyIncreaseDetected: true,
      nodeLevelLatency: {
        current: 145,
        previous: 120,
        change: 20.8,
      },
      ingressToPodDelays: {
        detected: true,
        affectedNodes: 5,
      },
      infraLatencyTrend: Array.from({ length: 12 }, (_, i) => ({
        timestamp: new Date(now.getTime() - (11 - i) * 5 * 60 * 1000),
        latency: 120 + Math.random() * 30,
      })),
    },
    activeIncidents: [
      {
        id: 'INC-001',
        severity: 'CRITICAL',
        description: 'High CPU utilization on production web servers',
        impactedComponents: ['prod-web-01', 'prod-web-02', 'prod-web-03'],
        duration: '1h 23m',
        startedAt: new Date(now.getTime() - 83 * 60 * 1000),
        sources: ['METRICS', 'LOGS'],
        status: 'ACKNOWLEDGED',
        blastRadius: {
          serversAffected: 3,
          nodesAffected: 0,
          podsAffected: 0,
          servicesImpacted: ['web-service', 'api-service'],
        },
        ownership: {
          assignedTeam: 'Platform Team',
          onCallGroup: 'platform-oncall',
          escalationPath: ['platform-lead', 'engineering-manager'],
        },
        acknowledgement: {
          acknowledgedBy: 'john.doe@company.com',
          acknowledgedAt: new Date(now.getTime() - 60 * 60 * 1000),
          note: 'Investigating CPU spike',
        },
      },
      {
        id: 'INC-002',
        severity: 'HIGH',
        description: 'Kubernetes node NotReady in cluster k8s-prod-01',
        impactedComponents: ['k8s-prod-01-node-05'],
        duration: '45m',
        startedAt: new Date(now.getTime() - 45 * 60 * 1000),
        sources: ['KUBERNETES'],
        status: 'OPEN',
        blastRadius: {
          serversAffected: 0,
          nodesAffected: 1,
          podsAffected: 12,
          servicesImpacted: ['app-service'],
        },
        ownership: {
          assignedTeam: 'Kubernetes Team',
          onCallGroup: 'k8s-oncall',
          escalationPath: ['k8s-lead', 'platform-manager'],
        },
      },
      {
        id: 'INC-003',
        severity: 'MEDIUM',
        description: 'Disk space critical on database servers',
        impactedComponents: ['prod-db-02', 'prod-db-04'],
        duration: '2h 10m',
        startedAt: new Date(now.getTime() - 130 * 60 * 1000),
        sources: ['METRICS'],
        status: 'MITIGATED',
        blastRadius: {
          serversAffected: 2,
          nodesAffected: 0,
          podsAffected: 0,
          servicesImpacted: ['db-service'],
        },
        ownership: {
          assignedTeam: 'Database Team',
          onCallGroup: 'db-oncall',
          escalationPath: ['db-lead'],
        },
      },
    ],
    capacityRisk: {
      diskExhaustion: {
        forecastDays: 5,
        affectedServers: 8,
      },
      memorySaturation: {
        riskLevel: 'MEDIUM',
        affectedServers: 15,
      },
      cpuCapacity: {
        riskLevel: 'LOW',
        forecastDays: 30,
      },
      capacityTrend: Array.from({ length: 30 }, (_, i) => ({
        timestamp: new Date(now.getTime() - (29 - i) * 24 * 60 * 60 * 1000),
        disk: 70 + Math.random() * 10,
        memory: 65 + Math.random() * 15,
        cpu: 60 + Math.random() * 20,
      })),
    },
    recentChanges: [
      {
        id: 'CHG-001',
        type: 'SERVER_RESTART',
        description: 'Server restart initiated',
        timestamp: new Date(now.getTime() - 30 * 60 * 1000),
        serverName: 'prod-app-05',
        changedBy: 'jane.smith@company.com',
        source: 'MANUAL',
        auditTrail: {
          userId: 'jsmith',
          userName: 'Jane Smith',
          action: 'SERVER_RESTART',
          timestamp: new Date(now.getTime() - 30 * 60 * 1000),
        },
      },
      {
        id: 'CHG-002',
        type: 'CONFIG_CHANGE',
        description: 'Kubernetes config updated',
        timestamp: new Date(now.getTime() - 45 * 60 * 1000),
        clusterName: 'k8s-prod-02',
        changedBy: 'automation@company.com',
        source: 'AUTOMATION',
        auditTrail: {
          userId: 'automation',
          userName: 'Automation System',
          action: 'CONFIG_CHANGE',
          timestamp: new Date(now.getTime() - 45 * 60 * 1000),
        },
      },
      {
        id: 'CHG-003',
        type: 'NODE_DRAIN',
        description: 'Node drained for maintenance',
        timestamp: new Date(now.getTime() - 60 * 60 * 1000),
        clusterName: 'k8s-prod-01',
        changedBy: 'bob.jones@company.com',
        source: 'MANUAL',
        auditTrail: {
          userId: 'bjones',
          userName: 'Bob Jones',
          action: 'NODE_DRAIN',
          timestamp: new Date(now.getTime() - 60 * 60 * 1000),
        },
      },
      {
        id: 'CHG-004',
        type: 'MAINTENANCE_WINDOW',
        description: 'Scheduled maintenance window started',
        timestamp: new Date(now.getTime() - 90 * 60 * 1000),
        changedBy: 'alice.williams@company.com',
        source: 'MANUAL',
        auditTrail: {
          userId: 'awilliams',
          userName: 'Alice Williams',
          action: 'MAINTENANCE_WINDOW',
          timestamp: new Date(now.getTime() - 90 * 60 * 1000),
        },
      },
    ],
  };
}

export default function OverviewPage() {
  const { zone, environment, serverScope } = useInfra();
  const { rcaData, isVisible, hideRCA } = useRCAPanel();
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API call - Replace with actual API
    setLoading(true);
    const timer = setTimeout(() => {
      setData(generateMockData());
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [zone, environment, serverScope]);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-[var(--text-secondary)]">Loading overview data...</div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-6 bg-[var(--background)]">
      <div className="max-w-[1800px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[var(--foreground)]">Infrastructure Overview</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Zone: {zone} | Environment: {environment} | Scope: {serverScope.replace('_', ' ')}
          </p>
        </div>

        {/* Overall Infra Health */}
        <OverallHealthStrip data={data.overallHealth} />

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {/* Server Health Summary */}
          <ServerHealthSummary data={data.serverHealthSummary} />

          {/* Server Status Breakdown */}
          <ServerStatusBreakdown data={data.serverStatusBreakdown} />

          {/* Server Downtime */}
          <ServerDowntimeSection data={data.serverDowntime} />

          {/* Metrics Snapshot */}
          <div className="lg:col-span-2 xl:col-span-3">
            <MetricsSnapshot data={data.metricsSnapshot} />
          </div>

          {/* Kubernetes Overview */}
          <KubernetesOverview data={data.kubernetesOverview} />

          {/* Logs Snapshot */}
          <LogsSnapshot data={data.logsSnapshot} />

          {/* Traces Snapshot */}
          <TracesSnapshot data={data.tracesSnapshot} />

          {/* Active Incidents */}
          <div className="lg:col-span-2 xl:col-span-3">
            <ActiveIncidents data={data.activeIncidents} />
          </div>

          {/* Capacity & Risk */}
          <div className="lg:col-span-2">
            <CapacityRisk data={data.capacityRisk} />
          </div>

          {/* Recent Changes */}
          <RecentChanges data={data.recentChanges} />
        </div>
      </div>

      {/* Global RCA Panel - Rendered once at page level */}
      {isVisible && rcaData && (
        <div className="fixed inset-0 z-40 pointer-events-none">
          <div className="pointer-events-auto">
            <RCAPanel data={rcaData} onClose={hideRCA} />
          </div>
        </div>
      )}
    </div>
  );
}
