'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Server, ServerHealthDetail, ServerPerformanceMetrics, ServerLogEntry, ServerEvent, ServerTrace, RecentChange } from '@/types/infra';
import LineChart from '../charts/LineChart';

interface ServerDetailTabsProps {
  server: Server;
  healthDetails: ServerHealthDetail[];
  performanceMetrics: ServerPerformanceMetrics;
  logs: ServerLogEntry[];
  events: ServerEvent[];
  traces: ServerTrace[];
  changes: RecentChange[];
}

type Tab = 'health' | 'performance' | 'logs' | 'events' | 'traces' | 'changes' | 'impact';

export default function ServerDetailTabs({
  server,
  healthDetails,
  performanceMetrics,
  logs,
  events,
  traces,
  changes,
}: ServerDetailTabsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<Tab>((searchParams.get('tab') as Tab) || 'health');

  useEffect(() => {
    const tab = searchParams.get('tab') as Tab;
    if (tab && ['health', 'performance', 'logs', 'events', 'traces', 'changes', 'impact'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    router.replace(`?tab=${tab}`, { scroll: false });
  };

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: 'health', label: 'Health' },
    { id: 'performance', label: 'Performance' },
    { id: 'logs', label: 'Logs', count: logs.length },
    { id: 'events', label: 'Events', count: events.length },
    { id: 'traces', label: 'Traces', count: traces.length },
    { id: 'changes', label: 'Changes', count: changes.length },
    { id: 'impact', label: 'Impact' },
  ];

  return (
    <div className="mt-6">
      {/* Tab Navigation */}
      <div className="border-b border-[var(--border-color)]">
        <nav className="flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--foreground)]'
              }`}
            >
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span className="ml-2 px-2 py-0.5 bg-[var(--surface)] rounded text-xs">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'health' && (
          <HealthTab healthDetails={healthDetails} server={server} />
        )}
        {activeTab === 'performance' && (
          <PerformanceTab metrics={performanceMetrics} />
        )}
        {activeTab === 'logs' && (
          <LogsTab logs={logs} />
        )}
        {activeTab === 'events' && (
          <EventsTab events={events} />
        )}
        {activeTab === 'traces' && (
          <TracesTab traces={traces} />
        )}
        {activeTab === 'changes' && (
          <ChangesTab changes={changes} />
        )}
        {activeTab === 'impact' && (
          <ImpactTab server={server} />
        )}
      </div>
    </div>
  );
}

function ImpactTab({ server }: { server: Server }) {
  const router = useRouter();

  return (
    <div className="space-y-6">
      {/* Blast Radius */}
      <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Blast Radius</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {server.hostedServices && server.hostedServices.length > 0 && (
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded">
              <div className="text-sm text-[var(--text-secondary)] mb-1">Services</div>
              <div className="text-2xl font-bold">{server.hostedServices.length}</div>
              <div className="text-xs text-[var(--text-secondary)] mt-1">
                {server.hostedServices.slice(0, 3).join(', ')}
                {server.hostedServices.length > 3 && ` +${server.hostedServices.length - 3} more`}
              </div>
            </div>
          )}
          {server.hostedPods && server.hostedPods.length > 0 && (
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded">
              <div className="text-sm text-[var(--text-secondary)] mb-1">Pods</div>
              <div className="text-2xl font-bold">{server.hostedPods.length}</div>
            </div>
          )}
        </div>
      </div>

      {/* Linked Kubernetes Node */}
      {server.linkedKubernetesNode && (
        <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Linked Kubernetes Node</h3>
          <div
            className="p-4 border border-[var(--border-color)] rounded-lg hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
            onClick={() => router.push(`/infrastructure/kubernetes/${server.linkedKubernetesNode!.clusterId}/nodes/${server.linkedKubernetesNode!.nodeId}`)}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-[var(--foreground)]">{server.linkedKubernetesNode.nodeName}</div>
                <div className="text-sm text-[var(--text-secondary)] mt-1">
                  Cluster: {server.linkedKubernetesNode.clusterName}
                </div>
              </div>
              <button className="text-blue-600 dark:text-blue-400 hover:underline">View Node →</button>
            </div>
          </div>
        </div>
      )}

      {/* Hosted Pods */}
      {server.hostedPods && server.hostedPods.length > 0 && (
        <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Hosted Pods</h3>
          <div className="space-y-2">
            {server.hostedPods.map((pod) => (
              <div
                key={pod.podId}
                className="p-3 border border-[var(--border-color)] rounded hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
                onClick={() => router.push(`/infrastructure/kubernetes/${pod.clusterId}/nodes/${server.linkedKubernetesNode?.nodeId}/pods/${pod.podId}`)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-[var(--foreground)]">{pod.podName}</div>
                    <div className="text-xs text-[var(--text-secondary)]">Namespace: {pod.namespace}</div>
                  </div>
                  <button className="text-blue-600 dark:text-blue-400 hover:underline text-sm">View →</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Ownership */}
      {server.ownership && (
        <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Ownership & Escalation</h3>
          <div className="space-y-3">
            <div>
              <div className="text-sm text-[var(--text-secondary)] mb-1">Owner Team</div>
              <div className="text-[var(--foreground)] font-medium">{server.ownership.ownerTeam}</div>
            </div>
            <div>
              <div className="text-sm text-[var(--text-secondary)] mb-1">On-call Group</div>
              <div className="text-[var(--foreground)] font-medium">{server.ownership.onCallGroup}</div>
            </div>
            {server.ownership.escalationPath.length > 0 && (
              <div>
                <div className="text-sm text-[var(--text-secondary)] mb-1">Escalation Path</div>
                <div className="text-[var(--foreground)]">
                  {server.ownership.escalationPath.join(' → ')}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function HealthTab({ healthDetails, server }: { healthDetails: ServerHealthDetail[]; server: Server }) {
  return (
    <div className="space-y-4">
      <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Health Summary</h3>
        {healthDetails.length === 0 ? (
          <div className="text-center py-8 text-[var(--text-secondary)]">
            Server is healthy - no issues detected
          </div>
        ) : (
          <div className="space-y-4">
            {healthDetails.map((detail, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border ${
                  detail.severity === 'CRITICAL'
                    ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                    : detail.severity === 'HIGH'
                    ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
                    : 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="font-semibold text-[var(--foreground)]">{detail.reason}</div>
                  <span className={`text-xs px-2 py-1 rounded ${
                    detail.severity === 'CRITICAL' ? 'bg-red-600 text-white' :
                    detail.severity === 'HIGH' ? 'bg-orange-600 text-white' :
                    'bg-yellow-600 text-white'
                  }`}>
                    {detail.severity}
                  </span>
                </div>
                <div className="text-sm text-[var(--text-secondary)] mb-2">
                  Since: {detail.since.toLocaleString()}
                </div>
                {detail.impactedComponents.length > 0 && (
                  <div className="text-sm text-[var(--foreground)]">
                    Impacted: {detail.impactedComponents.join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PerformanceTab({ metrics }: { metrics: ServerPerformanceMetrics }) {
  const cpuData = metrics.cpu.map((p) => ({ timestamp: p.timestamp, value: p.value }));
  const memoryData = metrics.memory.map((p) => ({ timestamp: p.timestamp, value: p.value }));
  const diskData = metrics.disk.map((p) => ({ timestamp: p.timestamp, value: p.value }));
  const networkData = metrics.network.map((p) => ({ timestamp: p.timestamp, value: p.value }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">CPU Utilization</h3>
          <div className="h-64">
            <LineChart data={cpuData} height={256} color="#3b82f6" showPoints={false} />
          </div>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Memory Utilization</h3>
          <div className="h-64">
            <LineChart data={memoryData} height={256} color="#10b981" showPoints={false} />
          </div>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Disk Usage</h3>
          <div className="h-64">
            <LineChart data={diskData} height={256} color="#f59e0b" showPoints={false} />
          </div>
        </div>

        <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Network Throughput</h3>
          <div className="h-64">
            <LineChart data={networkData} height={256} color="#8b5cf6" showPoints={false} />
          </div>
        </div>
      </div>
    </div>
  );
}

function LogsTab({ logs }: { logs: ServerLogEntry[] }) {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return 'bg-red-600';
      case 'ERROR':
        return 'bg-red-500';
      case 'WARN':
        return 'bg-yellow-500';
      default:
        return 'bg-blue-500';
    }
  };

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
      <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Server Logs</h3>
      {logs.length === 0 ? (
        <div className="text-center py-8 text-[var(--text-secondary)]">No logs available</div>
      ) : (
        <div className="space-y-2">
          {logs.map((log) => (
            <div
              key={log.id}
              className="p-3 rounded border border-[var(--border-color)] hover:bg-[var(--surface-elevated)] transition-colors"
            >
              <div className="flex items-start gap-3">
                <span className={`w-2 h-2 rounded-full ${getSeverityColor(log.severity)} mt-2`}></span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-[var(--text-secondary)]">
                      {log.timestamp.toLocaleString()}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded ${getSeverityColor(log.severity)} text-white`}>
                      {log.severity}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)]">{log.source}</span>
                  </div>
                  <div className="text-sm text-[var(--foreground)] font-mono">{log.message}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EventsTab({ events }: { events: ServerEvent[] }) {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
      <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Events Timeline (RCA)</h3>
      {events.length === 0 ? (
        <div className="text-center py-8 text-[var(--text-secondary)]">No events available</div>
      ) : (
        <div className="space-y-4">
          {events.map((event) => (
            <div
              key={event.id}
              className="flex items-start gap-4 p-4 rounded border border-[var(--border-color)] hover:bg-[var(--surface-elevated)] transition-colors"
            >
              <div className="flex-shrink-0 w-2 h-2 rounded-full bg-blue-600 mt-2"></div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-[var(--text-secondary)]">
                    {event.timestamp.toLocaleString()}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    event.severity === 'CRITICAL' ? 'bg-red-600' :
                    event.severity === 'HIGH' ? 'bg-orange-600' :
                    'bg-yellow-600'
                  } text-white`}>
                    {event.severity}
                  </span>
                  <span className="text-xs px-2 py-0.5 bg-[var(--surface)] rounded">
                    {event.type}
                  </span>
                </div>
                <div className="text-sm text-[var(--foreground)]">{event.description}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function TracesTab({ traces }: { traces: ServerTrace[] }) {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
      <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Infrastructure Traces</h3>
      {traces.length === 0 ? (
        <div className="text-center py-8 text-[var(--text-secondary)]">No traces available</div>
      ) : (
        <div className="space-y-4">
          {traces.map((trace) => (
            <div
              key={trace.id}
              className="p-4 rounded border border-[var(--border-color)] hover:bg-[var(--surface-elevated)] transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-[var(--foreground)]">{trace.component}</span>
                <span className={`text-sm font-semibold ${
                  trace.latency > 200 ? 'text-red-600' : trace.latency > 100 ? 'text-yellow-600' : 'text-green-600'
                }`}>
                  {trace.latency}ms
                </span>
              </div>
              <div className="text-xs text-[var(--text-secondary)] mb-2">
                {trace.timestamp.toLocaleString()}
              </div>
              {Object.keys(trace.details).length > 0 && (
                <div className="text-xs text-[var(--text-secondary)] font-mono bg-gray-50 dark:bg-gray-800 p-2 rounded mt-2">
                  {JSON.stringify(trace.details, null, 2)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ChangesTab({ changes }: { changes: RecentChange[] }) {
  const getChangeTypeIcon = (type: string) => {
    switch (type) {
      case 'SERVER_RESTART':
        return '🔄';
      case 'CONFIG_CHANGE':
        return '⚙️';
      case 'NODE_DRAIN':
        return '⬇️';
      case 'MAINTENANCE_WINDOW':
        return '🔧';
      default:
        return '📝';
    }
  };

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6">
      <h3 className="text-lg font-semibold mb-4 text-[var(--foreground)]">Recent Changes</h3>
      {changes.length === 0 ? (
        <div className="text-center py-8 text-[var(--text-secondary)]">No changes recorded</div>
      ) : (
        <div className="space-y-3">
          {changes.map((change) => (
            <div
              key={change.id}
              className="flex items-start gap-3 p-4 rounded border border-[var(--border-color)] hover:bg-[var(--surface-elevated)] transition-colors"
            >
              <span className="text-xl">{getChangeTypeIcon(change.type)}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-[var(--foreground)] mb-1">
                  {change.description}
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {change.timestamp.toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
