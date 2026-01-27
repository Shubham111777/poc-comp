'use client';

import { useState, useMemo } from 'react';
import LineChart from '@/components/charts/LineChart';
import MultiLineChart from '@/components/charts/MultiLineChart';

const mockInfraComponents = [
  {
    id: 'glb-1',
    name: 'Global Load Balancer',
    zone: 'External',
    status: 'healthy',
    availability: 99.99,
    avgLatency: 12,
    packetDrops: 0.01,
    throughput: 1250,
  },
  {
    id: 'dr-1',
    name: 'DR Routing',
    zone: 'External',
    status: 'healthy',
    availability: 99.95,
    avgLatency: 15,
    packetDrops: 0.02,
    throughput: 1200,
  },
  {
    id: 'fw-dmz',
    name: 'DMZ Firewall',
    zone: 'DMZ',
    status: 'degraded',
    availability: 98.5,
    avgLatency: 8,
    packetDrops: 2.3,
    throughput: 1245,
  },
  {
    id: 'nginx-1',
    name: 'NGINX Proxy',
    zone: 'DMZ',
    status: 'healthy',
    availability: 99.8,
    avgLatency: 15,
    packetDrops: 0.2,
    throughput: 1210,
  },
];

export default function InfrastructureHealthPage() {
  const [selectedZone, setSelectedZone] = useState<string>('All');
  const [expandedComponent, setExpandedComponent] = useState<string | null>(null);

  const zones = ['All', 'External', 'DMZ', 'MZ', 'Internal'];
  const filteredComponents = selectedZone === 'All'
    ? mockInfraComponents
    : mockInfraComponents.filter(c => c.zone === selectedZone);

  const kpiData = {
    availability: 99.56,
    avgLatency: 12.5,
    packetDrops: 0.63,
    activeIncidents: 1,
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
        value: baseValue * (1 + variation),
      });
    }
    return dataPoints;
  };

  const availabilityTrend = useMemo(() => generateTrendData(kpiData.availability, 0.01), []);
  const latencyTrend = useMemo(() => generateTrendData(kpiData.avgLatency, 0.15), []);
  const packetDropTrend = useMemo(() => generateTrendData(kpiData.packetDrops, 0.2), []);

  const getComponentTrendData = (component: typeof mockInfraComponents[0]) => {
    return {
      availability: generateTrendData(component.availability, 0.01),
      latency: generateTrendData(component.avgLatency, 0.15),
      packetDrops: generateTrendData(component.packetDrops, 0.2),
      throughput: generateTrendData(component.throughput, 0.1),
    };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-200 dark:border-green-800';
      case 'degraded':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800';
      case 'down':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-800';
      default:
        return 'bg-[var(--surface)] text-gray-800 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700';
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">Infrastructure Health</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Network and infrastructure operational view for Infra and DevOps teams
        </p>
      </div>

      {/* KPI Summary Strip with Sparklines */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-4 overflow-hidden">
          <div className="text-sm text-[var(--text-secondary)] mb-1">Infra Availability</div>
          <div className="text-2xl font-bold">{kpiData.availability}%</div>
          <div className="text-xs text-green-600 mt-1 mb-2">↑ 0.02%</div>
          <div className="h-12 -mx-2">
            <LineChart
              data={availabilityTrend}
              height={48}
              color="#10b981"
              showPoints={false}
            />
          </div>
        </div>
        <div className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-4 overflow-hidden">
          <div className="text-sm text-[var(--text-secondary)] mb-1">Average Latency</div>
          <div className="text-2xl font-bold">{kpiData.avgLatency}ms</div>
          <div className="text-xs text-green-600 mt-1 mb-2">↓ 1.2ms</div>
          <div className="h-12 -mx-2">
            <LineChart
              data={latencyTrend}
              height={48}
              color="#3b82f6"
              showPoints={false}
            />
          </div>
        </div>
        <div className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-4 overflow-hidden">
          <div className="text-sm text-[var(--text-secondary)] mb-1">Packet Drops</div>
          <div className="text-2xl font-bold">{kpiData.packetDrops}%</div>
          <div className="text-xs text-yellow-600 mt-1 mb-2">↑ 0.1%</div>
          <div className="h-12 -mx-2">
            <LineChart
              data={packetDropTrend}
              height={48}
              color="#f59e0b"
              showPoints={false}
            />
          </div>
        </div>
        <div className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-4">
          <div className="text-sm text-[var(--text-secondary)] mb-1">Active Incidents</div>
          <div className="text-2xl font-bold text-red-600">{kpiData.activeIncidents}</div>
          <div className="text-xs text-[var(--text-secondary)] mt-1">1 degraded</div>
        </div>
      </div>

      {/* Zone-level Trend Charts - Multiple Servers */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-4 overflow-hidden">
          <MultiLineChart
            series={mockInfraComponents.map((component, index) => ({
              name: component.name,
              data: generateTrendData(component.availability, 0.01),
              color: component.status === 'healthy' ? '#10b981' : component.status === 'degraded' ? '#f59e0b' : '#ef4444',
            }))}
            height={150}
            title="Zone Availability Trend (All Servers)"
            yAxisLabel="Availability %"
          />
        </div>
        <div className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-4 overflow-hidden">
          <MultiLineChart
            series={mockInfraComponents.map((component, index) => ({
              name: component.name,
              data: generateTrendData(component.avgLatency, 0.15),
              color: component.status === 'healthy' ? '#3b82f6' : component.status === 'degraded' ? '#f59e0b' : '#ef4444',
            }))}
            height={150}
            title="Average Latency Trend (All Servers)"
            yAxisLabel="Latency (ms)"
          />
        </div>
        <div className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-4 overflow-hidden">
          <MultiLineChart
            series={mockInfraComponents.map((component, index) => ({
              name: component.name,
              data: generateTrendData(component.packetDrops, 0.2),
              color: component.status === 'healthy' ? '#10b981' : component.status === 'degraded' ? '#f59e0b' : '#ef4444',
            }))}
            height={150}
            title="Packet Drop Rate Trend (All Servers)"
            yAxisLabel="Drop rate %"
          />
        </div>
      </div>

      {/* Zone Filter */}
      <div className="mb-4 flex gap-2">
        {zones.map((zone) => (
          <button
            key={zone}
            onClick={() => setSelectedZone(zone)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedZone === zone
                ? 'bg-blue-600 text-white'
                : 'bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] hover:bg-[var(--surface-elevated)] dark:hover:bg-gray-700'
            }`}
          >
            {zone}
          </button>
        ))}
      </div>

      {/* Zone-based Health Sections */}
      {['External', 'DMZ', 'MZ', 'Internal'].map((zone) => {
        const zoneComponents = filteredComponents.filter(c => c.zone === zone);
        if (zoneComponents.length === 0 && selectedZone !== 'All' && selectedZone !== zone) return null;

        return (
          <div key={zone} className="mb-6">
            <h2 className="text-lg font-semibold mb-4">{zone} Zone</h2>
            <div className="grid grid-cols-1 gap-4">
              {zoneComponents.map((component) => (
                <div
                  key={component.id}
                  className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-6"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold mb-2">{component.name}</h3>
                      <span className={`px-2 py-1 rounded text-xs font-medium border ${getStatusColor(component.status)}`}>
                        {component.status.toUpperCase()}
                      </span>
                    </div>
                    <button className="text-sm text-blue-600 hover:text-blue-700">
                      View in Flow →
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-4 mb-4">
                    <div>
                      <div className="text-xs text-[var(--text-secondary)] mb-1">Availability</div>
                      <div className="text-lg font-semibold">{component.availability}%</div>
                    </div>
                    <div>
                      <div className="text-xs text-[var(--text-secondary)] mb-1">Avg Latency</div>
                      <div className="text-lg font-semibold">{component.avgLatency}ms</div>
                    </div>
                    <div>
                      <div className="text-xs text-[var(--text-secondary)] mb-1">Packet Drops</div>
                      <div className="text-lg font-semibold">{component.packetDrops}%</div>
                    </div>
                    <div>
                      <div className="text-xs text-[var(--text-secondary)] mb-1">Throughput</div>
                      <div className="text-lg font-semibold">{component.throughput} req/s</div>
                    </div>
                  </div>

                  {/* View More Button */}
                  <button
                    onClick={() => setExpandedComponent(expandedComponent === component.id ? null : component.id)}
                    className="text-sm text-blue-600 hover:text-blue-700 mb-2"
                  >
                    {expandedComponent === component.id ? 'Show Less' : 'View More →'}
                  </button>

                  {/* Expanded Trend Charts */}
                  {expandedComponent === component.id && (
                    <div className="mt-4 space-y-4 border-t border-[var(--border-color)] pt-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <LineChart
                            data={getComponentTrendData(component).latency}
                            height={120}
                            color="#3b82f6"
                            title="Latency Trend"
                            yAxisLabel="ms"
                          />
                        </div>
                        <div>
                          <LineChart
                            data={getComponentTrendData(component).throughput}
                            height={120}
                            color="#10b981"
                            title="Throughput Trend"
                            yAxisLabel="req/s"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <LineChart
                            data={getComponentTrendData(component).availability}
                            height={120}
                            color="#10b981"
                            title="Availability Trend"
                            yAxisLabel="%"
                          />
                        </div>
                        <div>
                          <LineChart
                            data={getComponentTrendData(component).packetDrops}
                            height={120}
                            color="#f59e0b"
                            title="Packet Drop Rate Trend"
                            yAxisLabel="%"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
