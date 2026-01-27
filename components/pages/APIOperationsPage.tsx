'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import LineChart from '@/components/charts/LineChart';
import BarChart from '@/components/charts/BarChart';
import TimelineChart from '@/components/charts/TimelineChart';

interface RootCause {
  component: string;
  reason: string;
  confidence: number;
  firstDetected: Date;
  impact: string[];
  suggestedActions: string[];
  relatedAlerts: number;
  relatedLogs: number;
}

interface TimelineEvent {
  timestamp: Date;
  status: 'working' | 'degraded' | 'failed';
  label?: string;
}

interface API {
  id: string;
  name: string;
  endpoint: string;
  status: 'healthy' | 'degraded' | 'down';
  traffic: number;
  errorRate: number;
  avgLatency: number;
  p95Latency: number;
  statusCodes: Record<string, number>;
  sla: number;
  slo: number;
  rootCause?: RootCause;
  timeline?: TimelineEvent[];
}

const mockAPIs: API[] = [
  {
    id: 'api-eapi',
    name: 'EAPI Gateway',
    endpoint: '/api/v1/eapi/*',
    status: 'down',
    traffic: 0,
    errorRate: 100,
    avgLatency: 0,
    p95Latency: 0,
    statusCodes: { '200': 0, '400': 0, '500': 100 },
    sla: 99.9,
    slo: 0,
    rootCause: {
      component: 'EAPI Service Cluster',
      reason: 'Database connection pool exhausted',
      confidence: 95,
      firstDetected: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      impact: ['All EAPI endpoints', 'Message Queue processing', 'Backend Service 1'],
      suggestedActions: [
        'Check database connection pool configuration',
        'Review database server health',
        'Verify backend service availability',
        'Check message queue consumer status',
      ],
      relatedAlerts: 3,
      relatedLogs: 45,
    },
    timeline: [
      {
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 24 hours ago
        status: 'working' as const,
        label: 'Normal Operation',
      },
      {
        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
        status: 'working' as const,
        label: 'Peak Traffic',
      },
      {
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
        status: 'degraded' as const,
        label: 'Performance Degradation',
      },
      {
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
        status: 'degraded' as const,
        label: 'Increased Error Rate',
      },
      {
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        status: 'failed' as const,
        label: 'Service Failure',
      },
    ] as TimelineEvent[],
  },
  {
    id: 'api-papi',
    name: 'PAPI Gateway',
    endpoint: '/api/v1/papi/*',
    status: 'healthy',
    traffic: 450,
    errorRate: 0.1,
    avgLatency: 35,
    p95Latency: 65,
    statusCodes: { '200': 99.9, '400': 0.05, '500': 0.05 },
    sla: 99.9,
    slo: 99.9,
    timeline: [
      {
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 24 hours ago
        status: 'working' as const,
        label: 'Normal Operation',
      },
      {
        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
        status: 'working' as const,
        label: 'Stable Performance',
      },
      {
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
        status: 'working' as const,
        label: 'Current Status',
      },
    ] as TimelineEvent[],
  },
  {
    id: 'api-sapi',
    name: 'SAPI Gateway',
    endpoint: '/api/v1/sapi/*',
    status: 'healthy',
    traffic: 380,
    errorRate: 0.15,
    avgLatency: 28,
    p95Latency: 58,
    statusCodes: { '200': 99.85, '400': 0.1, '500': 0.05 },
    sla: 99.9,
    slo: 99.95,
    timeline: [
      {
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 24 hours ago
        status: 'working' as const,
        label: 'Normal Operation',
      },
      {
        timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
        status: 'working' as const,
        label: 'Optimal Performance',
      },
      {
        timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
        status: 'working' as const,
        label: 'Current Status',
      },
    ] as TimelineEvent[],
  },
];

export default function APIOperationsPage() {
  const router = useRouter();
  const [selectedAPI, setSelectedAPI] = useState<string | null>(null);

  const selectedAPIData = mockAPIs.find(api => api.id === selectedAPI);

  const handleViewInFlow = (apiId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    // Map API IDs to component IDs in flow
    const componentMap: Record<string, string> = {
      'api-eapi': 'eapi-cluster',
      'api-papi': 'papi-cluster',
      'api-sapi': 'sapi-cluster',
    };
    const componentId = componentMap[apiId] || apiId;
    router.push(`/?component=${componentId}`);
  };

  // Generate trend data for charts
  const generateTrendData = (baseValue: number, variance: number = 0.1) => {
    const now = Date.now();
    const dataPoints = [];
    for (let i = 59; i >= 0; i--) {
      const timestamp = new Date(now - i * 60000);
      const variation = (Math.random() - 0.5) * variance;
      dataPoints.push({
        timestamp,
        value: Math.max(0, baseValue * (1 + variation)),
      });
    }
    return dataPoints;
  };

  const getRequestVolumeData = (api: API) => {
    return generateTrendData(api.traffic, 0.15);
  };

  // Get slow endpoints data for the selected API
  const getSlowEndpoints = (api: API) => {
    if (api.status === 'down') {
      return [
        { endpoint: '/api/v1/eapi/users', latency: null, status: 'down' },
        { endpoint: '/api/v1/eapi/products', latency: null, status: 'down' },
        { endpoint: '/api/v1/eapi/orders', latency: null, status: 'down' },
      ];
    }
    // For healthy APIs, return mock slow endpoints
    return [
      { endpoint: '/api/v1/papi/products', latency: 125, status: 'slow' },
      { endpoint: '/api/v1/papi/users', latency: 65, status: 'healthy' },
      { endpoint: '/api/v1/sapi/orders', latency: 58, status: 'healthy' },
      { endpoint: '/api/v1/sapi/products', latency: 72, status: 'healthy' },
    ];
  };

  // Get API dependencies based on API ID
  const getAPIDependencies = (apiId: string) => {
    const dependencyMap: Record<string, { upstream: string[]; downstream: string[] }> = {
      'api-eapi': {
        upstream: ['Mule Gateway', 'NGINX Proxy', 'DMZ Firewall'],
        downstream: ['RH AMQ Queue - EAPI', 'Backend Service 1'],
      },
      'api-papi': {
        upstream: ['Mule Gateway', 'NGINX Proxy'],
        downstream: ['RH AMQ Queue - PAPI', 'Backend Service 2'],
      },
      'api-sapi': {
        upstream: ['Mule Gateway', 'NGINX Proxy'],
        downstream: ['RH AMQ Topic - Events', 'Analytics Service'],
      },
    };
    return dependencyMap[apiId] || { upstream: [], downstream: [] };
  };

  // Get impacted consumers based on API ID
  const getImpactedConsumers = (apiId: string) => {
    const consumerMap: Record<string, Array<{ name: string; failureRate: number; impact: string }>> = {
      'api-eapi': [
        { name: 'External API Consumer', failureRate: 100, impact: 'All requests failing' },
        { name: 'Mobile App', failureRate: 100, impact: 'User authentication blocked' },
        { name: 'Web Portal', failureRate: 100, impact: 'Checkout flow unavailable' },
      ],
      'api-papi': [],
      'api-sapi': [],
    };
    return consumerMap[apiId] || [];
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'degraded':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'down':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      default:
        return 'bg-[var(--surface)] text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  return (
    <div className="h-full flex">
      {/* API List - 60% */}
      <div className="w-[60%] border-r border-[var(--border-color)] overflow-y-auto p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-2">API Operations</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Day-to-day API operational monitoring and troubleshooting
          </p>
        </div>

        <div className="space-y-4">
          {mockAPIs.map((api) => (
            <div
              key={api.id}
              onClick={() => setSelectedAPI(api.id)}
              className={`bg-[var(--surface)] dark:bg-gray-800 border rounded-lg p-4 cursor-pointer transition-all ${
                selectedAPI === api.id
                  ? 'border-blue-500 ring-2 ring-blue-200 dark:ring-blue-800'
                  : 'border-[var(--border-color)] hover:border-blue-300'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-semibold mb-1">{api.name}</h3>
                  <div className="text-sm text-[var(--text-secondary)] font-mono">{api.endpoint}</div>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(api.status)}`}>
                  {api.status.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-4">
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">Traffic</div>
                  <div className="text-lg font-semibold">{api.traffic} req/s</div>
                </div>
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">Error Rate</div>
                  <div className={`text-lg font-semibold ${api.errorRate > 5 ? 'text-red-600' : 'text-green-600'}`}>
                    {api.errorRate}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">Avg Latency</div>
                  <div className="text-lg font-semibold">{api.avgLatency}ms</div>
                </div>
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">P95 Latency</div>
                  <div className="text-lg font-semibold">{api.p95Latency}ms</div>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-[var(--border-color)] flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div>
                    <span className="text-xs text-[var(--text-secondary)]">SLA: </span>
                    <span className="text-xs font-semibold">{api.sla}%</span>
                  </div>
                  <div>
                    <span className="text-xs text-[var(--text-secondary)]">SLO: </span>
                    <span className={`text-xs font-semibold ${api.slo >= api.sla ? 'text-green-600' : 'text-red-600'}`}>
                      {api.slo}%
                    </span>
                  </div>
                </div>
                <button 
                  onClick={(e) => handleViewInFlow(api.id, e)}
                  className="text-xs text-blue-600 hover:text-blue-700"
                >
                  View in Flow →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Panel - 40% */}
      <div className="flex-1 overflow-y-auto p-6">
        {selectedAPIData ? (
          <>
            <h2 className="text-xl font-bold mb-4">{selectedAPIData.name}</h2>

            {/* Status Timeline - Show for all APIs */}
            {selectedAPIData.timeline && selectedAPIData.timeline.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold mb-3">Status Timeline</h3>
                <div className="bg-[var(--surface)] dark:bg-gray-800 rounded-lg border border-[var(--border-color)] p-4 overflow-hidden">
                  <TimelineChart
                    events={selectedAPIData.timeline}
                    height={180}
                    title={`${selectedAPIData.name} - Status History`}
                  />
                </div>
              </div>
            )}

            {/* Root Cause Analysis - Show only for failed/degraded APIs */}
            {selectedAPIData.status !== 'healthy' && selectedAPIData.rootCause && (
              <div className="mb-6">
                <h3 className="text-sm font-semibold mb-3">Root Cause Analysis</h3>
                <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="font-semibold text-red-900 dark:text-red-100 mb-1">
                        {selectedAPIData.rootCause.component}
                      </div>
                      <div className="text-sm text-red-700 dark:text-red-300 mb-2">
                        {selectedAPIData.rootCause.reason}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[var(--text-secondary)]">Confidence:</span>
                      <span className="text-xs font-semibold bg-[var(--surface)] dark:bg-gray-800 px-2 py-1 rounded">
                        {selectedAPIData.rootCause.confidence}%
                      </span>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="text-xs text-[var(--text-secondary)] mb-1">First Detected:</div>
                    <div className="text-sm font-medium">
                      {selectedAPIData.rootCause.firstDetected.toLocaleString()}
                    </div>
                  </div>

                  <div className="mb-3">
                    <div className="text-xs text-[var(--text-secondary)] mb-2">Impact:</div>
                    <div className="space-y-1">
                      {selectedAPIData.rootCause.impact.map((item, idx) => (
                        <div key={idx} className="text-sm bg-[var(--surface)] dark:bg-gray-800 rounded px-2 py-1">
                          • {item}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mb-3">
                    <div className="text-xs text-[var(--text-secondary)] mb-2">Suggested Actions:</div>
                    <div className="space-y-1">
                      {selectedAPIData.rootCause.suggestedActions.map((action, idx) => (
                        <div key={idx} className="text-sm bg-[var(--surface)] dark:bg-gray-800 rounded px-2 py-1 flex items-center gap-2">
                          <span className="text-blue-600">→</span>
                          <span>{action}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pt-2 border-t border-red-200 dark:border-red-800">
                    <button
                      onClick={() => router.push(`/alerts?api=${selectedAPIData.id}`)}
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                    >
                      View {selectedAPIData.rootCause.relatedAlerts} Related Alerts →
                    </button>
                    <button
                      onClick={() => router.push(`/logs?component=${selectedAPIData.rootCause?.component}`)}
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                    >
                      View {selectedAPIData.rootCause.relatedLogs} Related Logs →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Request Volume Trend */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3">Request Volume Trend</h3>
              <div className="bg-[var(--surface)] dark:bg-gray-800 rounded-lg border border-[var(--border-color)] p-4 overflow-hidden">
                <LineChart
                  data={getRequestVolumeData(selectedAPIData)}
                  height={180}
                  color="#3b82f6"
                  title={`${selectedAPIData.name} - Request Volume`}
                  yAxisLabel="req/s"
                />
              </div>
            </div>

            {/* Failure Analysis */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3">Failure Analysis by Status Codes</h3>
              <div className="space-y-2">
                {Object.entries(selectedAPIData.statusCodes).map(([code, percentage]) => (
                  <div key={code} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        code.startsWith('2') ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                        code.startsWith('4') ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
                        'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                      }`}>
                        {code}
                      </span>
                      <span className="text-sm">{percentage}%</span>
                    </div>
                    <div className="w-32 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          code.startsWith('2') ? 'bg-green-500' :
                          code.startsWith('4') ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Slow Endpoints */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3">Endpoint Performance</h3>
              <div className="bg-[var(--surface)] dark:bg-gray-800 rounded-lg border border-[var(--border-color)] p-4">
                <div className="space-y-2">
                  {getSlowEndpoints(selectedAPIData).map((endpoint, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 rounded hover:bg-[var(--surface-elevated)] dark:hover:bg-gray-900 transition-colors"
                    >
                      <span className="font-mono text-xs text-[var(--foreground)]">{endpoint.endpoint}</span>
                      {endpoint.status === 'down' ? (
                        <span className="text-red-600 font-semibold text-sm">N/A (Down)</span>
                      ) : endpoint.status === 'slow' ? (
                        <span className="text-yellow-600 font-semibold text-sm">{endpoint.latency}ms</span>
                      ) : (
                        <span className="text-green-600 font-semibold text-sm">{endpoint.latency}ms</span>
                      )}
                    </div>
                  ))}
                  {getSlowEndpoints(selectedAPIData).length === 0 && (
                    <div className="text-sm text-[var(--text-secondary)] text-center py-4">
                      No endpoint data available
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* API Dependencies */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3">API Dependencies</h3>
              <div className="space-y-2">
                {getAPIDependencies(selectedAPIData.id).upstream.length > 0 && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded p-3">
                    <div className="text-sm font-medium mb-2">Upstream Dependencies</div>
                    <div className="space-y-1">
                      {getAPIDependencies(selectedAPIData.id).upstream.map((dep, idx) => (
                        <div key={idx} className="text-xs text-[var(--text-secondary)] flex items-center gap-2">
                          <span className="text-blue-600">↑</span>
                          <span>{dep}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {getAPIDependencies(selectedAPIData.id).downstream.length > 0 && (
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded p-3">
                    <div className="text-sm font-medium mb-2">Downstream Dependencies</div>
                    <div className="space-y-1">
                      {getAPIDependencies(selectedAPIData.id).downstream.map((dep, idx) => (
                        <div key={idx} className="text-xs text-[var(--text-secondary)] flex items-center gap-2">
                          <span className="text-yellow-600">↓</span>
                          <span>{dep}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {getAPIDependencies(selectedAPIData.id).upstream.length === 0 && 
                 getAPIDependencies(selectedAPIData.id).downstream.length === 0 && (
                  <div className="text-sm text-[var(--text-secondary)] text-center py-4">
                    No dependency data available
                  </div>
                )}
              </div>
            </div>

            {/* Impacted Consumers */}
            <div>
              <h3 className="text-sm font-semibold mb-3">Impacted Consumers</h3>
              {getImpactedConsumers(selectedAPIData.id).length > 0 ? (
                <div className="space-y-2">
                  {getImpactedConsumers(selectedAPIData.id).map((consumer, idx) => (
                    <div
                      key={idx}
                      className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded p-3"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="text-sm font-medium">{consumer.name}</div>
                        <div className={`text-xs font-semibold ${
                          consumer.failureRate >= 50 ? 'text-red-600' : 'text-yellow-600'
                        }`}>
                          {consumer.failureRate}% failure rate
                        </div>
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">{consumer.impact}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-gray-50 dark:bg-gray-900 rounded-lg border border-[var(--border-color)] p-4">
                  <div className="text-sm text-[var(--text-secondary)] text-center">
                    No impacted consumers detected
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="text-center text-[var(--text-secondary)] mt-20">
            <p>Select an API to view detailed information</p>
          </div>
        )}
      </div>
    </div>
  );
}
