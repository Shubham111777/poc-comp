'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import LineChart from '@/components/charts/LineChart';

const mockServices = [
  {
    id: 'eapi-1',
    name: 'EAPI Service',
    zone: 'MZ',
    type: 'Mule API',
    status: 'down',
    p50: 0,
    p95: 0,
    p99: 0,
    errorRate: 100,
    throughput: 0,
    availability: 0,
  },
  {
    id: 'papi-1',
    name: 'PAPI Service',
    zone: 'MZ',
    type: 'Mule API',
    status: 'healthy',
    p50: 28,
    p95: 65,
    p99: 120,
    errorRate: 0.1,
    throughput: 450,
    availability: 99.9,
  },
  {
    id: 'sapi-1',
    name: 'SAPI Service',
    zone: 'MZ',
    type: 'Mule API',
    status: 'healthy',
    p50: 25,
    p95: 58,
    p99: 110,
    errorRate: 0.15,
    throughput: 380,
    availability: 99.95,
  },
  {
    id: 'app-1',
    name: 'Non-Mule App 1',
    zone: 'Internal',
    type: 'Non-Mule',
    status: 'healthy',
    p50: 45,
    p95: 95,
    p99: 180,
    errorRate: 0.2,
    throughput: 250,
    availability: 99.8,
  },
  {
    id: 'backend-1',
    name: 'Backend Service 1',
    zone: 'Internal',
    type: 'Internal Service',
    status: 'degraded',
    p50: 180,
    p95: 450,
    p99: 800,
    errorRate: 15.5,
    throughput: 0,
    availability: 84.5,
  },
];

export default function ApplicationHealthPage() {
  const router = useRouter();
  const [selectedZone, setSelectedZone] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [expandedService, setExpandedService] = useState<string | null>(null);

  const handleViewInFlow = (serviceId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    // Navigate to System Flow page with component ID in query params
    router.push(`/?component=${serviceId}`);
  };

  const zones = ['All', 'External', 'DMZ', 'MZ', 'Internal'];
  const types = ['All', 'Mule API', 'Non-Mule', 'Internal Service'];
  const statuses = ['All', 'healthy', 'degraded', 'down'];

  const filteredServices = mockServices.filter(service => {
    return (selectedZone === 'All' || service.zone === selectedZone) &&
           (selectedType === 'All' || service.type === selectedType) &&
           (selectedStatus === 'All' || service.status === selectedStatus);
  });

  // Generate trend data for charts (moved to useEffect to avoid purity violations)
  type TrendData = Array<{ timestamp: Date; value: number }>;
  type ServiceTrendData = {
    p50: TrendData;
    p95: TrendData;
    p99: TrendData;
    errorRate: TrendData;
    throughput: TrendData;
    availability: TrendData;
  };

  type ChartData = {
    serviceTrendDataMap: Record<string, ServiceTrendData>;
    overallResponseTime: TrendData;
    overallErrorRate: TrendData;
    overallThroughput: TrendData;
  };

  // Generate trend data for charts (pure function)
  const generateTrendData = (baseValue: number, variance: number = 0.1): TrendData => {
    const now = Date.now();
    const dataPoints: TrendData = [];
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

  // Initialize chart data using lazy initializer to avoid setState in useEffect
  const [chartData] = useState<ChartData>(() => {
    // Generate trend data for each service
    const trendDataMap: Record<string, ServiceTrendData> = {};
    mockServices.forEach(service => {
      trendDataMap[service.id] = {
        p50: generateTrendData(service.p50, 0.15),
        p95: generateTrendData(service.p95, 0.15),
        p99: generateTrendData(service.p99, 0.15),
        errorRate: generateTrendData(service.errorRate, 0.2),
        throughput: generateTrendData(service.throughput, 0.1),
        availability: generateTrendData(service.availability, 0.01),
      };
    });

    // Generate summary charts data
    const avgP50 = mockServices.reduce((sum, s) => sum + s.p50, 0) / mockServices.length;
    const avgErrorRate = mockServices.reduce((sum, s) => sum + s.errorRate, 0) / mockServices.length;
    const totalThroughput = mockServices.reduce((sum, s) => sum + s.throughput, 0);

    return {
      serviceTrendDataMap: trendDataMap,
      overallResponseTime: generateTrendData(avgP50, 0.15),
      overallErrorRate: generateTrendData(avgErrorRate, 0.2),
      overallThroughput: generateTrendData(totalThroughput, 0.1),
    };
  });

  const getServiceTrendData = (service: typeof mockServices[0]): ServiceTrendData => {
    return chartData.serviceTrendDataMap[service.id] || {
      p50: [],
      p95: [],
      p99: [],
      errorRate: [],
      throughput: [],
      availability: [],
    };
  };

  const { overallResponseTime, overallErrorRate, overallThroughput } = chartData;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-100 text-green-800';
      case 'degraded':
        return 'bg-yellow-100 text-yellow-800';
      case 'down':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-(--surface) text-gray-800';
    }
  };

  const getHealthHeatmapColor = (availability: number) => {
    if (availability >= 99.9) return 'bg-green-500';
    if (availability >= 99.0) return 'bg-yellow-500';
    if (availability >= 95.0) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">Application Health</h1>
        <p className="text-sm text-(--text-secondary)">
          Service-centric health visibility for application and integration teams
        </p>
      </div>

      {/* Filters */}
      <div className="mb-6 flex gap-4">
        <div>
          <label className="text-xs text-(--text-secondary) mb-1 block">Zone</label>
          <select
            value={selectedZone}
            onChange={(e) => setSelectedZone(e.target.value)}
            className="px-3 py-2 border border-(--border-color) rounded-lg bg-(--background) text-sm"
          >
            {zones.map(zone => (
              <option key={zone} value={zone}>{zone}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-(--text-secondary) mb-1 block">Type</label>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 border border-(--border-color) rounded-lg bg-(--background) text-sm"
          >
            {types.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-(--text-secondary) mb-1 block">Status</label>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-(--border-color) rounded-lg bg-(--background) text-sm"
          >
            {statuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Charts */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-(--surface) border border-(--border-color) rounded-lg p-4 overflow-hidden">
          <LineChart
            data={overallResponseTime}
            height={150}
            color="#3b82f6"
            title="Overall Response Time (P50)"
            yAxisLabel="ms"
          />
        </div>
        <div className="bg-(--surface) border border-(--border-color) rounded-lg p-4 overflow-hidden">
          <LineChart
            data={overallErrorRate}
            height={150}
            color="#ef4444"
            title="Overall Error Rate"
            yAxisLabel="%"
          />
        </div>
        <div className="bg-(--surface) border border-(--border-color) rounded-lg p-4 overflow-hidden">
          <LineChart
            data={overallThroughput}
            height={150}
            color="#10b981"
            title="Overall Throughput"
            yAxisLabel="req/s"
          />
        </div>
      </div>

      {/* Health Heatmap */}
      <div className="mb-6 bg-(--surface) border border-(--border-color) rounded-lg p-4">
        <h2 className="text-sm font-semibold mb-4">Health Heatmap</h2>
        <div className="grid grid-cols-5 gap-2">
          {mockServices.map((service) => (
            <div
              key={service.id}
              className="text-center cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => setExpandedService(expandedService === service.id ? null : service.id)}
            >
              <div className={`h-12 rounded ${getHealthHeatmapColor(service.availability)} mb-2`} />
              <div className="text-xs font-medium truncate">{service.name}</div>
              <div className="text-xs text-(--text-secondary)">{service.availability}%</div>
            </div>
          ))}
        </div>
      </div>

      {/* Service Health Grid */}
      <div className="space-y-4">
        {filteredServices.map((service) => (
          <div
            key={service.id}
            className="bg-(--surface) border border-(--border-color) rounded-lg p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">{service.name}</h3>
                <div className="flex gap-2 flex-wrap">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(service.status)}`}>
                    {service.status.toUpperCase()}
                  </span>
                  <span className="px-2 py-1 rounded text-xs bg-blue-100 text-blue-800">
                    {service.type}
                  </span>
                  <span className="px-2 py-1 rounded text-xs bg-(--surface) text-gray-800">
                    {service.zone}
                  </span>
                </div>
              </div>
              <button 
                onClick={(e) => handleViewInFlow(service.id, e)}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                View in Flow →
              </button>
            </div>

            <div className="grid grid-cols-6 gap-4 mb-4">
              <div>
                <div className="text-xs text-(--text-secondary) mb-1">P50 Latency</div>
                <div className="text-lg font-semibold">{service.p50}ms</div>
              </div>
              <div>
                <div className="text-xs text-(--text-secondary) mb-1">P95 Latency</div>
                <div className="text-lg font-semibold">{service.p95}ms</div>
              </div>
              <div>
                <div className="text-xs text-(--text-secondary) mb-1">P99 Latency</div>
                <div className="text-lg font-semibold">{service.p99}ms</div>
              </div>
              <div>
                <div className="text-xs text-(--text-secondary) mb-1">Error Rate</div>
                <div className={`text-lg font-semibold ${service.errorRate > 5 ? 'text-red-600' : 'text-green-600'}`}>
                  {service.errorRate}%
                </div>
              </div>
              <div>
                <div className="text-xs text-(--text-secondary) mb-1">Throughput</div>
                <div className="text-lg font-semibold">{service.throughput} req/s</div>
              </div>
              <div>
                <div className="text-xs text-(--text-secondary) mb-1">Availability</div>
                <div className="text-lg font-semibold">{service.availability}%</div>
              </div>
            </div>

            {/* View More Button */}
            <button
              onClick={() => setExpandedService(expandedService === service.id ? null : service.id)}
              className="text-sm text-blue-600 hover:text-blue-700 mb-2"
            >
              {expandedService === service.id ? 'Show Less' : 'View More →'}
            </button>

            {/* Embedded Performance Trend Chart */}
            <div className="h-32 mb-4 overflow-hidden">
              <LineChart
                data={getServiceTrendData(service).errorRate}
                height={128}
                color={service.errorRate > 5 ? '#ef4444' : '#10b981'}
                title="Error Rate Trend"
                yAxisLabel="%"
                showPoints={false}
              />
            </div>

            {/* Expanded Charts */}
            {expandedService === service.id && (
              <div className="mt-4 space-y-4 border-t border-(--border-color) pt-4 overflow-hidden">
                <div className="grid grid-cols-2 gap-4">
                  <div className="overflow-hidden">
                    <LineChart
                      data={getServiceTrendData(service).p50}
                      height={120}
                      color="#3b82f6"
                      title="P50 Latency Trend"
                      yAxisLabel="ms"
                    />
                  </div>
                  <div className="overflow-hidden">
                    <LineChart
                      data={getServiceTrendData(service).p95}
                      height={120}
                      color="#8b5cf6"
                      title="P95 Latency Trend"
                      yAxisLabel="ms"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="overflow-hidden">
                    <LineChart
                      data={getServiceTrendData(service).throughput}
                      height={120}
                      color="#10b981"
                      title="Throughput Trend"
                      yAxisLabel="req/s"
                    />
                  </div>
                  <div className="overflow-hidden">
                    <LineChart
                      data={getServiceTrendData(service).availability}
                      height={120}
                      color="#10b981"
                      title="Availability Trend"
                      yAxisLabel="%"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Downstream Impact */}
            <div className="mt-4 pt-4 border-t border-(--border-color)">
              <div className="text-xs text-(--text-secondary) mb-2">Downstream Impact</div>
              <div className="flex gap-2">
                <span className="px-2 py-1 bg-yellow-50 text-yellow-800 rounded text-xs">
                  Message Queue
                </span>
                <span className="px-2 py-1 bg-yellow-50 text-yellow-800 rounded text-xs">
                  Backend Services
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
