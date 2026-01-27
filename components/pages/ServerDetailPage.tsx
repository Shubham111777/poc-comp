'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { useInfra } from '../contexts/InfraContext';
import { Server, ServerHealthDetail, ServerPerformanceMetrics, ServerLogEntry, ServerEvent, ServerTrace, RecentChange } from '@/types/infra';
import ServerDetailTabs from '../servers/ServerDetailTabs';

// Mock data generator
function generateMockServerData(serverId: string): {
  server: Server;
  healthDetails: ServerHealthDetail[];
  performanceMetrics: ServerPerformanceMetrics;
  logs: ServerLogEntry[];
  events: ServerEvent[];
  traces: ServerTrace[];
  changes: RecentChange[];
} {
  const now = new Date();
  const server: Server = {
    id: serverId,
    name: serverId.replace('server-', 'server-').replace('-', '-'),
    environment: 'PROD',
    zone: 'DC-MUMBAI',
    health: 'CRITICAL',
    status: 'DOWN',
    osType: 'Linux',
    ipAddress: '192.168.1.100',
    issueSummary: 'Disk usage at 98%',
    downtime: {
      duration: '42 min',
      since: new Date(now.getTime() - 42 * 60 * 1000),
    },
    tags: ['web', 'production'],
    groups: ['critical'],
    lastUpdated: now,
    ownership: {
      ownerTeam: 'Platform Team',
      onCallGroup: 'platform-oncall',
      escalationPath: ['platform-lead', 'engineering-manager'],
    },
    dataFreshness: {
      agentStatus: 'OK',
      lastDataReceived: new Date(now.getTime() - 2 * 60 * 1000),
    },
    linkedKubernetesNode: {
      nodeId: 'node-1',
      nodeName: 'node-1',
      clusterId: 'cluster-1',
      clusterName: 'prod-cluster-1',
    },
    hostedServices: ['web-service', 'api-service'],
    hostedPods: [
      {
        podId: 'pod-1',
        podName: 'web-pod-1',
        namespace: 'default',
        clusterId: 'cluster-1',
      },
    ],
  };

  const healthDetails: ServerHealthDetail[] = [
    {
      reason: 'Disk usage at 98%',
      severity: 'CRITICAL',
      since: new Date(now.getTime() - 42 * 60 * 1000),
      impactedComponents: ['/var/log', '/tmp'],
    },
    {
      reason: 'Server unreachable since 10:12 AM',
      severity: 'HIGH',
      since: new Date(now.getTime() - 42 * 60 * 1000),
      impactedComponents: ['SSH', 'HTTP'],
    },
  ];

  const performanceMetrics: ServerPerformanceMetrics = {
    cpu: Array.from({ length: 24 }, (_, i) => ({
      timestamp: new Date(now.getTime() - (23 - i) * 5 * 60 * 1000),
      value: 65 + Math.random() * 30,
    })),
    memory: Array.from({ length: 24 }, (_, i) => ({
      timestamp: new Date(now.getTime() - (23 - i) * 5 * 60 * 1000),
      value: 70 + Math.random() * 25,
    })),
    disk: Array.from({ length: 24 }, (_, i) => ({
      timestamp: new Date(now.getTime() - (23 - i) * 5 * 60 * 1000),
      value: 95 + Math.random() * 3,
    })),
    network: Array.from({ length: 24 }, (_, i) => ({
      timestamp: new Date(now.getTime() - (23 - i) * 5 * 60 * 1000),
      value: 40 + Math.random() * 20,
    })),
  };

  const logs: ServerLogEntry[] = Array.from({ length: 20 }, (_, i) => ({
    id: `log-${i}`,
    timestamp: new Date(now.getTime() - (19 - i) * 5 * 60 * 1000),
    severity: i < 3 ? 'CRITICAL' : i < 8 ? 'ERROR' : i < 12 ? 'WARN' : 'INFO',
    message: `Sample log message ${i + 1}: Disk space critical`,
    source: 'systemd',
  }));

  const events: ServerEvent[] = Array.from({ length: 15 }, (_, i) => ({
    id: `event-${i}`,
    timestamp: new Date(now.getTime() - (14 - i) * 10 * 60 * 1000),
    type: i % 3 === 0 ? 'METRIC_THRESHOLD' : i % 3 === 1 ? 'LOG_PATTERN' : 'STATUS_CHANGE',
    description: `Event ${i + 1}: ${i % 3 === 0 ? 'Disk threshold breached' : i % 3 === 1 ? 'Error pattern detected' : 'Status changed to DOWN'}`,
    severity: i < 3 ? 'CRITICAL' : i < 6 ? 'HIGH' : 'MEDIUM',
  }));

  const traces: ServerTrace[] = Array.from({ length: 10 }, (_, i) => ({
    id: `trace-${i}`,
    timestamp: new Date(now.getTime() - (9 - i) * 15 * 60 * 1000),
    latency: 100 + Math.random() * 150,
    component: (['NODE', 'DISK', 'NETWORK'] as const)[i % 3],
    details: { node: 'node-1', disk: '/dev/sda1' },
  }));

  const changes: RecentChange[] = Array.from({ length: 5 }, (_, i) => ({
    id: `change-${i}`,
    type: (['SERVER_RESTART', 'CONFIG_CHANGE', 'MAINTENANCE_WINDOW'] as const)[i % 3],
    description: `Change ${i + 1}: ${i % 3 === 0 ? 'Server restart initiated' : i % 3 === 1 ? 'Config updated' : 'Maintenance window started'}`,
    timestamp: new Date(now.getTime() - (4 - i) * 60 * 60 * 1000),
    serverName: server.name,
    changedBy: i % 2 === 0 ? 'admin@company.com' : 'automation@company.com',
    source: i % 2 === 0 ? 'MANUAL' : 'AUTOMATION',
    auditTrail: {
      userId: i % 2 === 0 ? 'admin' : 'automation',
      userName: i % 2 === 0 ? 'Admin User' : 'Automation System',
      action: (['SERVER_RESTART', 'CONFIG_CHANGE', 'MAINTENANCE_WINDOW'] as const)[i % 3],
      timestamp: new Date(now.getTime() - (4 - i) * 60 * 60 * 1000),
    },
  }));

  return {
    server,
    healthDetails,
    performanceMetrics,
    logs,
    events,
    traces,
    changes,
  };
}

export default function ServerDetailPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { zone, environment } = useInfra();
  const serverId = params.id as string;
  const activeTab = (searchParams.get('tab') || 'health') as string;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
    server: Server;
    healthDetails: ServerHealthDetail[];
    performanceMetrics: ServerPerformanceMetrics;
    logs: ServerLogEntry[];
    events: ServerEvent[];
    traces: ServerTrace[];
    changes: RecentChange[];
  } | null>(null);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setData(generateMockServerData(serverId));
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [serverId]);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-[var(--text-secondary)]">Loading server details...</div>
      </div>
    );
  }

  const { server } = data;
  const getHealthColor = (health: string) => {
    switch (health) {
      case 'CRITICAL':
        return 'text-red-600 dark:text-red-400';
      case 'DEGRADED':
        return 'text-yellow-600 dark:text-yellow-400';
      default:
        return 'text-green-600 dark:text-green-400';
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6 bg-[var(--background)]">
      <div className="max-w-[1800px] mx-auto space-y-6">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <button
            onClick={() => router.push('/')}
            className="hover:text-[var(--foreground)]"
          >
            Overview
          </button>
          <span>›</span>
          <button
            onClick={() => router.push('/infrastructure/servers')}
            className="hover:text-[var(--foreground)]"
          >
            Servers
          </button>
          <span>›</span>
          <span className="text-[var(--foreground)]">{server.name}</span>
        </div>

        {/* Server Header */}
        <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-[var(--foreground)] mb-2">
                {server.name} | {server.environment} | {server.osType} | {server.zone}
              </h1>
              <div className="flex items-center gap-4 text-sm">
                <span className={`font-semibold ${getHealthColor(server.health)}`}>
                  Health: {server.health}
                </span>
                {server.downtime && (
                  <span className="text-red-600 dark:text-red-400">
                    Down since {server.downtime.duration}
                  </span>
                )}
              </div>
            </div>
            <div className="text-right text-sm text-[var(--text-secondary)]">
              <div>IP: {server.ipAddress}</div>
              <div>Last Updated: {server.lastUpdated.toLocaleTimeString()}</div>
            </div>
          </div>

          {server.issueSummary && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded">
              <div className="text-sm font-medium text-red-800 dark:text-red-200">
                {server.issueSummary}
              </div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <ServerDetailTabs
          server={server}
          healthDetails={data.healthDetails}
          performanceMetrics={data.performanceMetrics}
          logs={data.logs}
          events={data.events}
          traces={data.traces}
          changes={data.changes}
        />
      </div>
    </div>
  );
}
