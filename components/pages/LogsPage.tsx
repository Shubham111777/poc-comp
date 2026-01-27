'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { LogEntry, LogFilters, LogAnalytics, LogLevel, ErrorType } from '@/types/logs';
import LogsFilters from '../logs/LogsFilters';
import LogEntryComponent from '../logs/LogEntry';
import LogsAnalytics from '../logs/LogsAnalytics';
import Breadcrumbs from '../Breadcrumbs';

// Mock data generator
function generateMockLogs(count: number, context?: { server?: string; timeRange?: string }): LogEntry[] {
  const logs: LogEntry[] = [];
  const now = new Date();
  const components = ['kernel', 'systemd', 'kubelet', 'nginx', 'postgres', 'redis', 'app'];
  const hosts = ['server-001', 'server-002', 'server-003', 'server-012', 'server-015'];
  const pods = ['app-pod-1', 'app-pod-2', 'web-pod-1', 'db-pod-1'];
  const containers = ['app-container', 'sidecar-container', 'init-container'];
  const errorTypes: ErrorType[] = ['DISK', 'OOM', 'NETWORK', 'AUTH', 'OTHER'];

  for (let i = 0; i < count; i++) {
    const timestamp = new Date(now.getTime() - (count - i) * 60000); // 1 minute intervals
    const level: LogLevel = i % 10 < 2 ? 'ERROR' : i % 10 < 4 ? 'WARN' : i % 10 < 7 ? 'INFO' : 'DEBUG';
    const component = components[Math.floor(Math.random() * components.length)];
    const host = context?.server || hosts[Math.floor(Math.random() * hosts.length)];
    const errorType = level === 'ERROR' ? errorTypes[Math.floor(Math.random() * errorTypes.length)] : undefined;

    let message = '';
    if (level === 'ERROR') {
      if (errorType === 'DISK') {
        message = `Disk write failed on /data (I/O error)`;
      } else if (errorType === 'OOM') {
        message = `Out of memory: process killed`;
      } else if (errorType === 'NETWORK') {
        message = `Network connection timeout`;
      } else if (errorType === 'AUTH') {
        message = `Authentication failed: invalid credentials`;
      } else {
        message = `Error occurred in ${component}`;
      }
    } else if (level === 'WARN') {
      message = `Service ${component} experienced delayed response`;
    } else {
      message = `Info message from ${component}`;
    }

    const entry: LogEntry = {
      id: `log-${i}`,
      timestamp,
      level,
      component,
      host,
      message,
      errorType,
      raw: `[${timestamp.toISOString()}] ${level} ${component}: ${message}`,
    };

    // Add Kubernetes context randomly
    if (Math.random() > 0.6) {
      entry.pod = pods[Math.floor(Math.random() * pods.length)];
      entry.namespace = 'default';
      entry.container = containers[Math.floor(Math.random() * containers.length)];
      entry.cluster = 'prod-cluster-1';
      entry.node = 'node-07';
    }

    // Add related metrics/traces for errors
    if (level === 'ERROR') {
      entry.relatedMetrics = [
        {
          metric: 'Disk Usage',
          timestamp: new Date(timestamp.getTime() - 60000),
          value: 95 + Math.random() * 3,
        },
      ];
      entry.relatedTraces = [
        {
          traceId: `trace-${i}`,
          timestamp: new Date(timestamp.getTime() - 30000),
          latency: 100 + Math.random() * 200,
        },
      ];
    }

    logs.push(entry);
  }

  return logs;
}

function generateMockAnalytics(): LogAnalytics {
  const now = new Date();
  const errorCountTrend = Array.from({ length: 24 }, (_, i) => ({
    timestamp: new Date(now.getTime() - (23 - i) * 60 * 60 * 1000),
    count: Math.floor(Math.random() * 50) + 10,
  }));

  return {
    errorCountTrend,
    topErrorTypes: [
      { type: 'DISK' as ErrorType, count: 45 },
      { type: 'OOM' as ErrorType, count: 32 },
      { type: 'NETWORK' as ErrorType, count: 28 },
      { type: 'AUTH' as ErrorType, count: 15 },
      { type: 'OTHER' as ErrorType, count: 12 },
    ],
    topAffectedServers: [
      { server: 'server-012', count: 23 },
      { server: 'server-001', count: 18 },
      { server: 'server-003', count: 15 },
      { server: 'server-015', count: 12 },
      { server: 'server-002', count: 8 },
    ],
    topAffectedPods: [
      { pod: 'app-pod-1', namespace: 'default', count: 15 },
      { pod: 'web-pod-1', namespace: 'production', count: 12 },
      { pod: 'db-pod-1', namespace: 'default', count: 8 },
    ],
  };
}

export default function LogsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [analytics, setAnalytics] = useState<LogAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState<LogFilters>({
    levels: (searchParams.get('severity')?.split(',') as LogLevel[]) || ['ERROR', 'WARN'],
    timeRange: searchParams.get('timeRange') || '1h',
    keyword: searchParams.get('keyword') || '',
    component: searchParams.get('component') || '',
    host: searchParams.get('host') || searchParams.get('server') || '',
    pod: searchParams.get('pod') || '',
    container: searchParams.get('container') || '',
    errorType: (searchParams.get('errorType')?.split(',') as ErrorType[]) || [],
  });

  // Load logs
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      const mockLogs = generateMockLogs(100, {
        server: filters.host,
        timeRange: filters.timeRange,
      });
      setLogs(mockLogs);
      setAnalytics(generateMockAnalytics());
      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [filters.host, filters.timeRange]);

  // Update URL with filters
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.levels.length > 0) params.set('severity', filters.levels.join(','));
    if (filters.timeRange) params.set('timeRange', filters.timeRange);
    if (filters.keyword) params.set('keyword', filters.keyword);
    if (filters.component) params.set('component', filters.component);
    if (filters.host) params.set('host', filters.host);
    if (filters.pod) params.set('pod', filters.pod);
    if (filters.container) params.set('container', filters.container);
    if (filters.errorType.length > 0) params.set('errorType', filters.errorType.join(','));

    router.replace(`/logs?${params.toString()}`, { scroll: false });
  }, [filters, router]);

  // Filter logs
  const filteredLogs = useMemo(() => {
    let filtered = [...logs];

    if (filters.levels.length > 0) {
      filtered = filtered.filter((log) => filters.levels.includes(log.level));
    }

    if (filters.keyword) {
      const keywordLower = filters.keyword.toLowerCase();
      filtered = filtered.filter((log) =>
        log.message.toLowerCase().includes(keywordLower) ||
        log.component.toLowerCase().includes(keywordLower) ||
        log.host?.toLowerCase().includes(keywordLower)
      );
    }

    if (filters.component) {
      filtered = filtered.filter((log) => log.component === filters.component);
    }

    if (filters.host) {
      filtered = filtered.filter((log) => log.host === filters.host);
    }

    if (filters.pod) {
      filtered = filtered.filter((log) => log.pod === filters.pod);
    }

    if (filters.container) {
      filtered = filtered.filter((log) => log.container === filters.container);
    }

    if (filters.errorType.length > 0) {
      filtered = filtered.filter((log) => log.errorType && filters.errorType.includes(log.errorType));
    }

    return filtered;
  }, [logs, filters]);

  // Extract available filter options
  const availableComponents = useMemo(() => Array.from(new Set(logs.map((l) => l.component))), [logs]);
  const availableHosts = useMemo(() => Array.from(new Set(logs.map((l) => l.host).filter(Boolean) as string[])), [logs]);
  const availablePods = useMemo(() => Array.from(new Set(logs.map((l) => l.pod).filter(Boolean) as string[])), [logs]);
  const availableContainers = useMemo(() => Array.from(new Set(logs.map((l) => l.container).filter(Boolean) as string[])), [logs]);

  const contextServer = filters.host || searchParams.get('server');
  const contextEnv = 'PROD';
  const contextZone = 'DC-MUMBAI';

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      <Breadcrumbs
        items={[
          { label: 'Overview', href: '/' },
          ...(contextServer ? [{ label: 'Servers', href: '/infrastructure/servers' }] : []),
          ...(contextServer ? [{ label: contextServer, href: `/infrastructure/servers/${contextServer}` }] : []),
          { label: 'Logs', href: '/logs' },
        ]}
      />

      {/* Header */}
      <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm mb-6">
        <h1 className="text-2xl font-bold text-[var(--foreground)] mb-4">Logs</h1>
        <div className="text-sm text-[var(--text-secondary)]">
          <div>Context:</div>
          {contextServer && <div>Server: {contextServer}</div>}
          <div>Environment: {contextEnv}</div>
          <div>Zone: {contextZone}</div>
          <div>Time Range: {filters.timeRange === '1h' ? 'Last 1 Hour' : filters.timeRange}</div>
        </div>
      </div>

      {/* Analytics */}
      {analytics && <LogsAnalytics analytics={analytics} />}

      {/* Filters */}
      <LogsFilters
        filters={filters}
        onFiltersChange={setFilters}
        availableComponents={availableComponents}
        availableHosts={availableHosts}
        availablePods={availablePods}
        availableContainers={availableContainers}
      />

      {/* Logs List */}
      <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg shadow-sm">
        <div className="p-4 border-b border-[var(--border-color)]">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              Log Entries ({filteredLogs.length})
            </h2>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-[var(--text-secondary)]">Loading logs...</div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-8 text-center text-[var(--text-secondary)]">No logs found matching filters</div>
        ) : (
          <div className="divide-y divide-[var(--border-color)]">
            {filteredLogs.map((log) => (
              <LogEntryComponent key={log.id} entry={log} keyword={filters.keyword} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
