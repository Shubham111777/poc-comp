'use client';

import { useState, useMemo } from 'react';
import LogEntry from '@/components/logs/LogEntry';
import LineChart from '@/components/charts/LineChart';
import BarChart from '@/components/charts/BarChart';
import PieChart from '@/components/charts/PieChart';
import RelatedAlertsView from '@/components/logs/RelatedAlertsView';

const mockLogs = [
  {
    id: 'log-1',
    timestamp: new Date(Date.now() - 120000),
    component: 'EAPI Service',
    checkpointId: 'CP-006',
    zone: 'MZ',
    severity: 'error' as const,
    message: 'Service unavailable - connection timeout to backend',
    requestId: 'req-abc123',
    structuredFields: {
      errorCode: 'DB_CONN_POOL_EXHAUSTED',
      layer: 'App',
      statusCode: 500,
    },
    stackTrace: 'at com.example.EAPIService.handleRequest(EAPIService.java:123)\nat com.example.EAPIService.process(EAPIService.java:456)',
    flowPath: ['External', 'GLB', 'Firewall', 'NGINX', 'Mule Gateway', 'EAPI Service'],
    relatedAlerts: 2,
    relatedMetrics: { latency: 250, errorRate: 15.5 },
    relatedTraces: { traceId: 'trace-xyz789' },
  },
  {
    id: 'log-2',
    timestamp: new Date(Date.now() - 115000),
    component: 'DMZ Firewall',
    checkpointId: 'CP-003',
    zone: 'DMZ',
    severity: 'warning' as const,
    message: 'High packet drop rate detected: 2.3%',
    requestId: 'req-abc124',
    structuredFields: {
      packetDropRate: 2.3,
      threshold: 2.0,
    },
    flowPath: ['External', 'GLB', 'DMZ Firewall'],
    relatedAlerts: 1,
  },
  {
    id: 'log-3',
    timestamp: new Date(Date.now() - 110000),
    component: 'RH AMQ Queue',
    checkpointId: 'CP-009',
    zone: 'Internal',
    severity: 'warning' as const,
    message: 'Queue depth exceeded threshold: 12500 messages',
    requestId: undefined,
    structuredFields: {
      queueDepth: 12500,
      threshold: 10000,
      consumerLag: 5000,
    },
    flowPath: ['EAPI Service', 'RH AMQ Queue'],
  },
  {
    id: 'log-4',
    timestamp: new Date(Date.now() - 105000),
    component: 'Backend Service 1',
    checkpointId: 'CP-011',
    zone: 'Internal',
    severity: 'error' as const,
    message: 'Database connection pool exhausted',
    requestId: 'req-abc125',
    structuredFields: {
      errorCode: 'DB_CONN_POOL_EXHAUSTED',
      activeConnections: 100,
      maxConnections: 100,
    },
    stackTrace: 'at com.example.BackendService.getConnection(BackendService.java:234)\nat com.example.BackendService.query(BackendService.java:567)',
    flowPath: ['EAPI Service', 'RH AMQ Queue', 'Backend Service 1'],
    relatedAlerts: 3,
  },
  {
    id: 'log-5',
    timestamp: new Date(Date.now() - 100000),
    component: 'PAPI Service',
    checkpointId: 'CP-007',
    zone: 'MZ',
    severity: 'info' as const,
    message: 'Request processed successfully',
    requestId: 'req-abc126',
    structuredFields: {
      statusCode: 200,
      duration: 35,
    },
    flowPath: ['Mule Gateway', 'PAPI Service'],
  },
];

export default function LogsEventsPage() {
  const [selectedComponent, setSelectedComponent] = useState<string>('All');
  const [selectedZone, setSelectedZone] = useState<string>('All');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('All');
  const [selectedLog, setSelectedLog] = useState<string | null>(null);
  const [fullContextLog, setFullContextLog] = useState<any>(null);

  const components = ['All', ...Array.from(new Set(mockLogs.map(log => log.component)))];
  const zones = ['All', 'External', 'DMZ', 'MZ', 'Internal'];
  const severities = ['All', 'error', 'warning', 'info'];

  const filteredLogs = mockLogs.filter(log => {
    return (selectedComponent === 'All' || log.component === selectedComponent) &&
           (selectedZone === 'All' || log.zone === selectedZone) &&
           (selectedSeverity === 'All' || log.severity === selectedSeverity);
  });

  const selectedLogData = mockLogs.find(log => log.id === selectedLog);

  // Generate chart data
  const logVolumeData = useMemo(() => {
    const now = Date.now();
    const dataPoints = [];
    for (let i = 59; i >= 0; i--) {
      const timestamp = new Date(now - i * 60000);
      const count = mockLogs.filter(log => {
        const logTime = log.timestamp.getTime();
        return logTime >= timestamp.getTime() - 60000 && logTime < timestamp.getTime();
      }).length;
      dataPoints.push({ timestamp, value: count });
    }
    return dataPoints;
  }, []);

  const severityDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredLogs.forEach(log => {
      counts[log.severity] = (counts[log.severity] || 0) + 1;
    });
    return Object.entries(counts).map(([label, value]) => ({
      label: label.toUpperCase(),
      value,
      color: label === 'error' ? '#ef4444' : label === 'warning' ? '#f59e0b' : '#3b82f6',
    }));
  }, [filteredLogs]);

  const componentLogVolume = useMemo(() => {
    const counts: Record<string, number> = {};
    // Use all logs, not just filtered, for better representation
    mockLogs.forEach(log => {
      counts[log.component] = (counts[log.component] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([label, value]) => ({ 
        label: label.length > 15 ? label.substring(0, 15) + '...' : label, 
        value,
        color: value >= 2 ? '#ef4444' : value === 1 ? '#f59e0b' : '#10b981'
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, []);

  const errorRateData = useMemo(() => {
    const now = Date.now();
    const dataPoints = [];
    for (let i = 59; i >= 0; i--) {
      const timestamp = new Date(now - i * 60000);
      const logsInWindow = mockLogs.filter(log => {
        const logTime = log.timestamp.getTime();
        return logTime >= timestamp.getTime() - 60000 && logTime < timestamp.getTime();
      });
      const errorCount = logsInWindow.filter(log => log.severity === 'error').length;
      const errorRate = logsInWindow.length > 0 ? (errorCount / logsInWindow.length) * 100 : 0;
      dataPoints.push({ timestamp, value: errorRate });
    }
    return dataPoints;
  }, []);

  return (
    <div className="h-full flex flex-col">
      {/* Summary Charts Section */}
      <div className="p-6 border-b border-[var(--border-color)] bg-gray-50 dark:bg-gray-900">
        <h1 className="text-2xl font-bold mb-4">Logs & Events</h1>
        <p className="text-sm text-[var(--text-secondary)] mb-4">
          Centralized log and event analysis correlated with system flow
        </p>

        {/* Active Filters */}
        <div className="flex gap-2 mb-4 flex-wrap">
          {selectedComponent !== 'All' && (
            <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs">
              Component: {selectedComponent} ×
            </span>
          )}
          {selectedZone !== 'All' && (
            <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs">
              Zone: {selectedZone} ×
            </span>
          )}
          {selectedSeverity !== 'All' && (
            <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs">
              Severity: {selectedSeverity} ×
            </span>
          )}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-[var(--surface)] dark:bg-gray-800 rounded-lg p-4 border border-[var(--border-color)] overflow-hidden">
            <LineChart
              data={logVolumeData}
              height={150}
              color="#3b82f6"
              title="Log Volume Over Time"
              yAxisLabel="Logs per minute"
            />
          </div>
          <div className="bg-[var(--surface)] dark:bg-gray-800 rounded-lg p-4 border border-[var(--border-color)] overflow-hidden">
            <PieChart
              data={severityDistribution}
              size={150}
              title="Severity Distribution"
            />
          </div>
          <div className="bg-[var(--surface)] dark:bg-gray-800 rounded-lg p-4 border border-[var(--border-color)] overflow-hidden">
            <BarChart
              data={componentLogVolume}
              height={150}
              title="Log Volume by Component"
            />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Log Stream - 60% */}
        <div className="w-[60%] border-r border-[var(--border-color)] flex flex-col">
          <div className="p-4 border-b border-[var(--border-color)] bg-[var(--surface)] dark:bg-gray-800">
            {/* Filters */}
            <div className="flex gap-4">
              <div>
                <label className="text-xs text-[var(--text-secondary)] mb-1 block">Component</label>
                <select
                  value={selectedComponent}
                  onChange={(e) => setSelectedComponent(e.target.value)}
                  className="px-3 py-2 border border-[var(--border-color)] rounded-lg bg-[var(--background)] text-sm"
                >
                  {components.map(comp => (
                    <option key={comp} value={comp}>{comp}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-[var(--text-secondary)] mb-1 block">Zone</label>
                <select
                  value={selectedZone}
                  onChange={(e) => setSelectedZone(e.target.value)}
                  className="px-3 py-2 border border-[var(--border-color)] rounded-lg bg-[var(--background)] text-sm"
                >
                  {zones.map(zone => (
                    <option key={zone} value={zone}>{zone}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-[var(--text-secondary)] mb-1 block">Severity</label>
                <select
                  value={selectedSeverity}
                  onChange={(e) => setSelectedSeverity(e.target.value)}
                  className="px-3 py-2 border border-[var(--border-color)] rounded-lg bg-[var(--background)] text-sm"
                >
                  {severities.map(sev => (
                    <option key={sev} value={sev}>{sev}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Live Log Stream */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-3">
              {filteredLogs.map((log) => {
                // Map severity to level for LogEntry component
                const severityToLevel: Record<string, 'ERROR' | 'WARN' | 'INFO' | 'DEBUG'> = {
                  'error': 'ERROR',
                  'warning': 'WARN',
                  'info': 'INFO',
                };
                
                const logEntry = {
                  id: log.id,
                  timestamp: log.timestamp,
                  level: severityToLevel[log.severity] || 'INFO' as const,
                  component: log.component,
                  message: log.message,
                  raw: log.stackTrace,
                  relatedTraces: log.relatedTraces ? [{
                    traceId: log.relatedTraces.traceId,
                    timestamp: log.timestamp,
                    latency: log.relatedMetrics?.latency || 0,
                  }] : undefined,
                  relatedMetrics: log.relatedMetrics ? [{
                    metric: 'Latency',
                    timestamp: log.timestamp,
                    value: log.relatedMetrics.latency || 0,
                  }] : undefined,
                };
                
                return (
                  <LogEntry
                    key={log.id}
                    entry={logEntry}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Detail Panel - 40% */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50 dark:bg-gray-900">
          {selectedLogData ? (
            <>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Log Details</h2>
                <button
                  onClick={() => setSelectedLog(null)}
                  className="text-sm text-[var(--text-secondary)] hover:text-[var(--foreground)]"
                >
                  Clear
                </button>
              </div>

              {/* Tier 3: Full Context View */}
              {fullContextLog && fullContextLog.id === selectedLogData.id ? (
                <div className="space-y-6">
                  {/* Tabs */}
                  <div className="flex gap-2 border-b border-[var(--border-color)]">
                    <button className="px-4 py-2 text-sm font-medium border-b-2 border-blue-600 text-blue-600">
                      Structured
                    </button>
                    <button className="px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--foreground)]">
                      Trace
                    </button>
                    <button className="px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--foreground)]">
                      Metrics
                    </button>
                    <button className="px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--foreground)]">
                      Alerts
                    </button>
                  </div>

                  {/* Structured Fields Tab */}
                  <div>
                    <h3 className="text-sm font-semibold mb-3">Structured Fields</h3>
                    <div className="bg-[var(--surface)] dark:bg-gray-800 rounded-lg p-4 border border-[var(--border-color)]">
                      <pre className="text-xs font-mono overflow-x-auto">
                        {JSON.stringify(
                          {
                            timestamp: selectedLogData.timestamp.toISOString(),
                            severity: selectedLogData.severity,
                            component: selectedLogData.component,
                            checkpoint: selectedLogData.checkpointId,
                            zone: selectedLogData.zone,
                            message: selectedLogData.message,
                            requestId: selectedLogData.requestId,
                            ...selectedLogData.structuredFields,
                          },
                          null,
                          2
                        )}
                      </pre>
                    </div>
                  </div>

                  {/* Related Metrics */}
                  {selectedLogData.relatedMetrics && (
                    <div>
                      <h3 className="text-sm font-semibold mb-3">Related Metrics</h3>
                      <div className="bg-[var(--surface)] dark:bg-gray-800 rounded-lg p-4 border border-[var(--border-color)] overflow-hidden">
                        <LineChart
                          data={errorRateData}
                          height={150}
                          color="#ef4444"
                          title="Error Rate Trend"
                          yAxisLabel="Error rate %"
                        />
                      </div>
                    </div>
                  )}

                  {/* Related Alerts */}
                  {selectedLogData.relatedAlerts !== undefined && (
                    <div>
                      <h3 className="text-sm font-semibold mb-3">Related Alerts ({selectedLogData.relatedAlerts})</h3>
                      <RelatedAlertsView logId={selectedLogData.id} alertCount={selectedLogData.relatedAlerts} />
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <div className="text-xs text-[var(--text-secondary)] mb-1">Timestamp</div>
                    <div className="text-sm font-mono">{selectedLogData.timestamp.toLocaleString()}</div>
                  </div>

                  <div>
                    <div className="text-xs text-[var(--text-secondary)] mb-1">Component</div>
                    <div className="text-sm font-medium">{selectedLogData.component}</div>
                    <button className="text-xs text-blue-600 hover:text-blue-700 mt-1">
                      View in Flow →
                    </button>
                  </div>

                  <div>
                    <div className="text-xs text-[var(--text-secondary)] mb-1">Zone</div>
                    <div className="text-sm">{selectedLogData.zone}</div>
                  </div>

                  {selectedLogData.requestId && (
                    <div>
                      <div className="text-xs text-[var(--text-secondary)] mb-1">Request ID</div>
                      <div className="text-sm font-mono bg-[var(--surface)] dark:bg-gray-800 rounded p-3 border border-[var(--border-color)]">
                        {selectedLogData.requestId}
                      </div>
                    </div>
                  )}

                  {/* Request Context */}
                  {selectedLogData.requestId && (
                    <div>
                      <h3 className="text-sm font-semibold mb-2">Request Context</h3>
                      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded p-3">
                        <div className="text-xs space-y-1">
                          <div>Path: /api/v1/eapi/users</div>
                          <div>Method: GET</div>
                          <div>Status: 500</div>
                          <div>Duration: Timeout</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Error Rate Chart */}
                  <div>
                    <h3 className="text-sm font-semibold mb-2">Error Rate Trend</h3>
                    <div className="bg-[var(--surface)] dark:bg-gray-800 rounded-lg p-4 border border-[var(--border-color)] overflow-hidden">
                      <LineChart
                        data={errorRateData}
                        height={120}
                        color="#ef4444"
                        yAxisLabel="Error rate %"
                      />
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center text-[var(--text-secondary)] mt-20">
              <p>Select a log entry to view detailed information</p>
              <p className="text-xs mt-2">Click "View Details" on any log entry to expand it</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
