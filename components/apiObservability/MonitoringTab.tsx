'use client';

import { useState, useEffect, useMemo } from 'react';
import { APIEndpointHotspot, ErrorGroup, DependencyContribution } from '@/types/apiObservability';
import LineChart from '@/components/charts/LineChart';

// Mock data generators
const generateHotspots = (): APIEndpointHotspot[] => {
  const endpoints = [
    { endpoint: '/api/v1/users', method: 'GET' },
    { endpoint: '/api/v1/orders', method: 'POST' },
    { endpoint: '/api/v1/products', method: 'GET' },
    { endpoint: '/api/v1/payments', method: 'POST' },
    { endpoint: '/api/v1/inventory', method: 'GET' },
    { endpoint: '/api/v1/auth/login', method: 'POST' },
    { endpoint: '/api/v1/reports', method: 'GET' },
    { endpoint: '/api/v1/notifications', method: 'POST' },
  ];

  return endpoints.map((ep, idx) => {
    const p95 = 50 + Math.random() * 150;
    const errorRate = Math.random() * 3;
    const traffic = 1000 + Math.random() * 9000;
    const impact = traffic * (errorRate / 100) * (p95 / 100);
    
    let status: 'healthy' | 'degraded' | 'critical';
    if (errorRate > 2 || p95 > 200) status = 'critical';
    else if (errorRate > 1 || p95 > 150) status = 'degraded';
    else status = 'healthy';

    const trend: 'up' | 'down' | 'flat' = idx % 3 === 0 ? 'up' : idx % 3 === 1 ? 'down' : 'flat';

    return {
      endpoint: ep.endpoint,
      httpMethod: ep.method,
      healthStatus: status,
      p50Latency: Math.round(p95 * 0.4),
      p95Latency: Math.round(p95),
      p99Latency: Math.round(p95 * 1.3),
      errorRatePercent: Math.round(errorRate * 100) / 100,
      trafficImpact: Math.round(impact),
      trend,
      baselineComparison: {
        p95LatencyDeviation: Math.round((Math.random() * 30 - 10) * 10) / 10,
        errorRateDeviation: Math.round((Math.random() * 5 - 1) * 10) / 10,
      },
    };
  }).sort((a, b) => b.trafficImpact - a.trafficImpact);
};

const generateErrorGroups = (): ErrorGroup[] => {
  return [
    {
      exceptionType: 'DatabaseConnectionException',
      message: 'Connection pool exhausted',
      statusCode: 500,
      count: 1250,
      contributionPercent: 45.2,
      firstSeen: new Date(Date.now() - 2 * 60 * 60 * 1000),
      lastSeen: new Date(),
      affectedEndpoints: ['/api/v1/users', '/api/v1/orders'],
    },
    {
      exceptionType: 'TimeoutException',
      message: 'External API timeout after 5s',
      statusCode: 504,
      count: 680,
      contributionPercent: 24.6,
      firstSeen: new Date(Date.now() - 4 * 60 * 60 * 1000),
      lastSeen: new Date(),
      affectedEndpoints: ['/api/v1/payments'],
    },
    {
      exceptionType: 'ValidationException',
      message: 'Invalid request payload',
      statusCode: 400,
      count: 420,
      contributionPercent: 15.2,
      firstSeen: new Date(Date.now() - 24 * 60 * 60 * 1000),
      lastSeen: new Date(),
      affectedEndpoints: ['/api/v1/orders', '/api/v1/products'],
    },
    {
      exceptionType: 'AuthenticationException',
      message: 'Invalid token',
      statusCode: 401,
      count: 410,
      contributionPercent: 14.9,
      firstSeen: new Date(Date.now() - 12 * 60 * 60 * 1000),
      lastSeen: new Date(),
      affectedEndpoints: ['/api/v1/auth/login'],
    },
  ];
};

const generateDependencyContributions = (endpoint: string): DependencyContribution => {
  const total = 80 + Math.random() * 120;
  return {
    endpoint,
    appProcessingTime: Math.round(total * 0.4),
    databaseTime: Math.round(total * 0.3),
    externalServiceTime: Math.round(total * 0.2),
    queueWaitTime: Math.round(total * 0.1),
    totalTime: Math.round(total),
  };
};

const generateLatencyData = (baseValue: number) => {
  const now = Date.now();
  const dataPoints = [];
  for (let i = 59; i >= 0; i--) {
    dataPoints.push({
      timestamp: new Date(now - i * 60000),
      value: Math.max(0, baseValue + (Math.random() - 0.5) * 20),
    });
  }
  return dataPoints;
};

const generateErrorRateData = (baseValue: number) => {
  const now = Date.now();
  const dataPoints = [];
  for (let i = 59; i >= 0; i--) {
    dataPoints.push({
      timestamp: new Date(now - i * 60000),
      value: Math.max(0, baseValue + (Math.random() - 0.5) * 0.5),
    });
  }
  return dataPoints;
};

export default function MonitoringTab() {
  const [hotspots, setHotspots] = useState<APIEndpointHotspot[]>([]);
  const [errorGroups, setErrorGroups] = useState<ErrorGroup[]>([]);
  const [selectedEndpoint, setSelectedEndpoint] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'impact' | 'latency' | 'error'>('impact');

  useEffect(() => {
    setHotspots(generateHotspots());
    setErrorGroups(generateErrorGroups());
    
    const interval = setInterval(() => {
      setHotspots(generateHotspots());
      setErrorGroups(generateErrorGroups());
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const sortedHotspots = useMemo(() => {
    const sorted = [...hotspots];
    switch (sortBy) {
      case 'latency':
        return sorted.sort((a, b) => b.p95Latency - a.p95Latency);
      case 'error':
        return sorted.sort((a, b) => b.errorRatePercent - a.errorRatePercent);
      default:
        return sorted.sort((a, b) => b.trafficImpact - a.trafficImpact);
    }
  }, [hotspots, sortBy]);

  const selectedDependency = selectedEndpoint 
    ? generateDependencyContributions(selectedEndpoint)
    : null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-100 text-green-800';
      case 'degraded':
        return 'bg-yellow-100 text-yellow-800';
      case 'critical':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return '↑';
      case 'down':
        return '↓';
      default:
        return '→';
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up':
        return 'text-red-600';
      case 'down':
        return 'text-green-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold mb-2">API Observability - Monitoring</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Debug and prioritize. Answer: "What is broken and what should I fix first?"
        </p>
      </div>

      {/* Real-Time Hotspot Table */}
      <div className="bg-white border border-[var(--border-color)] rounded-lg">
        <div className="p-4 border-b border-[var(--border-color)] flex items-center justify-between">
          <h2 className="text-lg font-semibold">Real-Time Hotspot Table</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setSortBy('impact')}
              className={`px-3 py-1 rounded text-xs ${
                sortBy === 'impact' ? 'bg-blue-600 text-white' : 'bg-gray-200'
              }`}
            >
              Sort by Impact
            </button>
            <button
              onClick={() => setSortBy('latency')}
              className={`px-3 py-1 rounded text-xs ${
                sortBy === 'latency' ? 'bg-blue-600 text-white' : 'bg-gray-200'
              }`}
            >
              Sort by Latency
            </button>
            <button
              onClick={() => setSortBy('error')}
              className={`px-3 py-1 rounded text-xs ${
                sortBy === 'error' ? 'bg-blue-600 text-white' : 'bg-gray-200'
              }`}
            >
              Sort by Error Rate
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)]">API Endpoint</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)]">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)]">P95 Latency</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)]">Error Rate %</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)]">Traffic Impact</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)]">Trend</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)]">Baseline Dev</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {sortedHotspots.map((hotspot, idx) => (
                <tr
                  key={idx}
                  onClick={() => setSelectedEndpoint(hotspot.endpoint)}
                  className={`cursor-pointer hover:bg-gray-50 ${
                    selectedEndpoint === hotspot.endpoint ? 'bg-blue-50' : ''
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="font-mono text-sm">{hotspot.httpMethod}</div>
                    <div className="text-xs text-[var(--text-secondary)]">{hotspot.endpoint}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(hotspot.healthStatus)}`}>
                      {hotspot.healthStatus.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm font-semibold">{hotspot.p95Latency}ms</div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      P50: {hotspot.p50Latency}ms | P99: {hotspot.p99Latency}ms
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className={`text-sm font-semibold ${
                      hotspot.errorRatePercent > 2 ? 'text-red-600' : 
                      hotspot.errorRatePercent > 1 ? 'text-yellow-600' : 
                      'text-green-600'
                    }`}>
                      {hotspot.errorRatePercent}%
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm font-semibold">{hotspot.trafficImpact.toLocaleString()}</div>
                    <div className="text-xs text-[var(--text-secondary)]">Request-weighted</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-lg ${getTrendColor(hotspot.trend)}`}>
                      {getTrendIcon(hotspot.trend)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-xs">
                      <div>Latency: {hotspot.baselineComparison.p95LatencyDeviation > 0 ? '+' : ''}{hotspot.baselineComparison.p95LatencyDeviation}%</div>
                      <div>Error: {hotspot.baselineComparison.errorRateDeviation > 0 ? '+' : ''}{hotspot.baselineComparison.errorRateDeviation}%</div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Percentile-Based Metrics Explanation */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold mb-2">Why Percentiles Matter</h3>
        <p className="text-xs text-[var(--text-secondary)]">
          Averages can hide problems. P95 and P99 show the experience of your worst-case users. 
          A P95 of 200ms means 5% of requests take longer than 200ms, even if the average is 50ms.
        </p>
      </div>

      {/* Error Intelligence */}
      <div className="bg-white border border-[var(--border-color)] rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">Error Intelligence</h2>
        <div className="space-y-3">
          {errorGroups.map((group, idx) => (
            <div key={idx} className="border border-[var(--border-color)] rounded p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="font-semibold text-sm">{group.exceptionType}</div>
                  <div className="text-xs text-[var(--text-secondary)] mt-1">{group.message}</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-red-600">{group.contributionPercent}%</div>
                  <div className="text-xs text-[var(--text-secondary)]">{group.count} occurrences</div>
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)] mt-2">
                <div>Status: <span className="font-mono">{group.statusCode}</span></div>
                <div>Affected: {group.affectedEndpoints.join(', ')}</div>
                <div>First seen: {group.firstSeen.toLocaleString()}</div>
              </div>
              <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-red-500 h-2 rounded-full"
                  style={{ width: `${group.contributionPercent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dependency Contribution */}
      {selectedDependency && (
        <div className="bg-white border border-[var(--border-color)] rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">
            Dependency Contribution - {selectedDependency.endpoint}
          </h2>
          <div className="grid grid-cols-5 gap-4">
            <div>
              <div className="text-xs text-[var(--text-secondary)] mb-1">App Processing</div>
              <div className="text-lg font-semibold">{selectedDependency.appProcessingTime}ms</div>
              <div className="text-xs text-[var(--text-secondary)]">
                {Math.round((selectedDependency.appProcessingTime / selectedDependency.totalTime) * 100)}%
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-secondary)] mb-1">Database</div>
              <div className="text-lg font-semibold">{selectedDependency.databaseTime}ms</div>
              <div className="text-xs text-[var(--text-secondary)]">
                {Math.round((selectedDependency.databaseTime / selectedDependency.totalTime) * 100)}%
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-secondary)] mb-1">External Services</div>
              <div className="text-lg font-semibold">{selectedDependency.externalServiceTime}ms</div>
              <div className="text-xs text-[var(--text-secondary)]">
                {Math.round((selectedDependency.externalServiceTime / selectedDependency.totalTime) * 100)}%
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-secondary)] mb-1">Queue / Wait</div>
              <div className="text-lg font-semibold">{selectedDependency.queueWaitTime}ms</div>
              <div className="text-xs text-[var(--text-secondary)]">
                {Math.round((selectedDependency.queueWaitTime / selectedDependency.totalTime) * 100)}%
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-secondary)] mb-1">Total</div>
              <div className="text-lg font-semibold">{selectedDependency.totalTime}ms</div>
            </div>
          </div>
        </div>
      )}

      {/* Minimal Charts */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white border border-[var(--border-color)] rounded-lg p-4">
          <h3 className="text-sm font-semibold mb-3">P95 Latency Over Time</h3>
          <LineChart
            data={generateLatencyData(100)}
            height={200}
            color="#3b82f6"
            title="P95 Latency"
            yAxisLabel="ms"
          />
        </div>
        <div className="bg-white border border-[var(--border-color)] rounded-lg p-4">
          <h3 className="text-sm font-semibold mb-3">Error Rate Over Time</h3>
          <LineChart
            data={generateErrorRateData(1.5)}
            height={200}
            color="#ef4444"
            title="Error Rate"
            yAxisLabel="%"
          />
        </div>
      </div>
    </div>
  );
}
