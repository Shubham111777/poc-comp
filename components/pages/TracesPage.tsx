'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Trace, TraceSpan, TraceFilters, TraceAnalytics, TraceStatus, ComponentType } from '@/types/traces';
import TracesFilters from '../traces/TracesFilters';
import TraceRow from '../traces/TraceRow';
import TraceDetailPanel from '../traces/TraceDetailPanel';
import TracesAnalytics from '../traces/TracesAnalytics';
import Breadcrumbs from '../Breadcrumbs';

// Mock data generator
function generateMockTraces(count: number, context?: { server?: string; node?: string; pod?: string }): Trace[] {
  const traces: Trace[] = [];
  const now = new Date();
  const components: ComponentType[] = ['INGRESS', 'LOAD_BALANCER', 'NODE', 'POD', 'CONTAINER', 'SERVICE'];
  const servers = ['server-001', 'server-002', 'server-012', 'server-015'];
  const nodes = ['node-01', 'node-05', 'node-07', 'node-10'];
  const pods = ['app-pod-1', 'web-pod-1', 'db-pod-1'];

  for (let i = 0; i < count; i++) {
    const startTime = new Date(now.getTime() - (count - i) * 60000); // 1 minute intervals
    const duration = 200 + Math.random() * 2000; // 200ms to 2200ms
    const status: TraceStatus = duration > 1500 || Math.random() > 0.85 ? 'ERROR' : 
                                 duration > 1000 ? 'TIMEOUT' : 'SUCCESS';
    
    const traceId = `trace-${i.toString(36)}-${Date.now()}`;
    const serverId = context?.server || servers[Math.floor(Math.random() * servers.length)];
    const nodeId = context?.node || nodes[Math.floor(Math.random() * nodes.length)];
    const podId = context?.pod || pods[Math.floor(Math.random() * pods.length)];

    // Generate spans
    const spanCount = 3 + Math.floor(Math.random() * 4); // 3-6 spans
    const spans: TraceSpan[] = Array.from({ length: spanCount }, (_, j) => {
      const spanDuration = duration / spanCount + (Math.random() - 0.5) * 100;
      const spanStart = new Date(startTime.getTime() + (j * spanDuration));
      return {
        id: `span-${i}-${j}`,
        name: components[j % components.length],
        component: components[j % components.length] as ComponentType,
        startTime: spanStart,
        duration: Math.max(10, spanDuration),
        status: (j === spanCount - 1 && status === 'ERROR' ? 'ERROR' : 'SUCCESS') as TraceStatus,
        error: j === spanCount - 1 && status === 'ERROR' ? 'Connection timeout' : undefined,
        metadata: j === 0 ? { method: 'GET', path: '/api/v1/data' } : undefined,
      };
    });

    const path = spans.map(s => s.name).join(' → ');

    traces.push({
      id: traceId,
      startTime,
      duration,
      status,
      path,
      spans,
      serverId,
      nodeId,
      podId,
      clusterId: 'prod-cluster-1',
      relatedLogs: status === 'ERROR' ? [
        {
          logId: `log-${i}`,
          timestamp: new Date(startTime.getTime() + duration),
          message: 'Error occurred during request processing',
        },
      ] : undefined,
      relatedMetrics: [
        {
          metric: 'Request Latency',
          timestamp: startTime,
          value: duration,
        },
      ],
    });
  }

  return traces;
}

function generateMockAnalytics(): TraceAnalytics {
  const now = new Date();
  return {
    latencyDistribution: [
      { range: '0-100ms', count: 45 },
      { range: '100-500ms', count: 120 },
      { range: '500-1000ms', count: 85 },
      { range: '1000-2000ms', count: 30 },
      { range: '2000ms+', count: 10 },
    ],
    topSlowComponents: [
      { component: 'CONTAINER' as ComponentType, avgLatency: 850, count: 45 },
      { component: 'POD' as ComponentType, avgLatency: 720, count: 38 },
      { component: 'NODE' as ComponentType, avgLatency: 650, count: 32 },
      { component: 'LOAD_BALANCER' as ComponentType, avgLatency: 580, count: 28 },
      { component: 'SERVICE' as ComponentType, avgLatency: 520, count: 25 },
    ],
    errorRateTrend: Array.from({ length: 24 }, (_, i) => ({
      timestamp: new Date(now.getTime() - (23 - i) * 60 * 60 * 1000),
      errorRate: Math.random() * 10 + 2,
    })),
  };
}

export default function TracesPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [traces, setTraces] = useState<Trace[]>([]);
  const [analytics, setAnalytics] = useState<TraceAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTrace, setSelectedTrace] = useState<Trace | null>(null);

  const [filters, setFilters] = useState<TraceFilters>({
    latencyMin: searchParams.get('latencyMin') ? Number(searchParams.get('latencyMin')) : undefined,
    latencyMax: searchParams.get('latencyMax') ? Number(searchParams.get('latencyMax')) : undefined,
    status: (searchParams.get('status')?.split(',') as TraceStatus[]) || ['SUCCESS', 'ERROR', 'TIMEOUT'],
    componentType: (searchParams.get('componentType')?.split(',') as ComponentType[]) || [],
    durationMin: searchParams.get('durationMin') ? Number(searchParams.get('durationMin')) : undefined,
    durationMax: searchParams.get('durationMax') ? Number(searchParams.get('durationMax')) : undefined,
    keyword: searchParams.get('keyword') || '',
  });

  // Load traces
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      const mockTraces = generateMockTraces(100, {
        server: searchParams.get('server') || undefined,
        node: searchParams.get('node') || undefined,
        pod: searchParams.get('pod') || undefined,
      });
      setTraces(mockTraces);
      setAnalytics(generateMockAnalytics());
      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchParams]);

  // Update URL with filters
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.latencyMin) params.set('latencyMin', filters.latencyMin.toString());
    if (filters.latencyMax) params.set('latencyMax', filters.latencyMax.toString());
    if (filters.status.length > 0) params.set('status', filters.status.join(','));
    if (filters.componentType.length > 0) params.set('componentType', filters.componentType.join(','));
    if (filters.durationMin) params.set('durationMin', filters.durationMin.toString());
    if (filters.durationMax) params.set('durationMax', filters.durationMax.toString());
    if (filters.keyword) params.set('keyword', filters.keyword);

    router.replace(`/traces?${params.toString()}`, { scroll: false });
  }, [filters, router]);

  // Filter traces
  const filteredTraces = useMemo(() => {
    let filtered = [...traces];

    if (filters.status.length > 0) {
      filtered = filtered.filter((trace) => filters.status.includes(trace.status));
    }

    if (filters.latencyMin !== undefined) {
      filtered = filtered.filter((trace) => trace.duration >= filters.latencyMin!);
    }

    if (filters.latencyMax !== undefined) {
      filtered = filtered.filter((trace) => trace.duration <= filters.latencyMax!);
    }

    if (filters.durationMin !== undefined) {
      filtered = filtered.filter((trace) => trace.duration >= filters.durationMin!);
    }

    if (filters.durationMax !== undefined) {
      filtered = filtered.filter((trace) => trace.duration <= filters.durationMax!);
    }

    if (filters.componentType.length > 0) {
      filtered = filtered.filter((trace) =>
        trace.spans.some((span) => filters.componentType.includes(span.component))
      );
    }

    if (filters.keyword) {
      const keywordLower = filters.keyword.toLowerCase();
      filtered = filtered.filter((trace) =>
        trace.id.toLowerCase().includes(keywordLower) ||
        trace.path.toLowerCase().includes(keywordLower) ||
        trace.spans.some((span) => span.name.toLowerCase().includes(keywordLower))
      );
    }

    // Sort by duration descending (slowest first)
    return filtered.sort((a, b) => b.duration - a.duration);
  }, [traces, filters]);

  const contextServer = searchParams.get('server');
  const contextNode = searchParams.get('node');
  const contextPod = searchParams.get('pod');
  const contextEnv = 'PROD';
  const contextZone = 'DC-MUMBAI';

  const scope = contextServer ? `Server-${contextServer}` :
                contextNode ? `Node-${contextNode}` :
                contextPod ? `Pod-${contextPod}` : 'All';

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      <Breadcrumbs
        items={[
          { label: 'Overview', href: '/' },
          ...(contextServer ? [{ label: 'Servers', href: '/infrastructure/servers' }] : []),
          ...(contextServer ? [{ label: contextServer, href: `/infrastructure/servers/${contextServer}` }] : []),
          ...(contextNode ? [{ label: 'Kubernetes', href: '/infrastructure/kubernetes' }] : []),
          { label: 'Traces', href: '/traces' },
        ]}
      />

      {/* Header */}
      <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm mb-6">
        <h1 className="text-2xl font-bold text-[var(--foreground)] mb-4">Traces</h1>
        <div className="text-sm text-[var(--text-secondary)]">
          <div>Context:</div>
          <div>Environment: {contextEnv}</div>
          <div>Zone: {contextZone}</div>
          <div>Scope: {scope}</div>
          <div>Time Range: Last 1 Hour</div>
        </div>
      </div>

      {/* Analytics */}
      {analytics && <TracesAnalytics analytics={analytics} />}

      {/* Filters */}
      <TracesFilters filters={filters} onFiltersChange={setFilters} />

      {/* Traces List */}
      <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg shadow-sm">
        <div className="p-4 border-b border-[var(--border-color)]">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              Trace Entries ({filteredTraces.length})
            </h2>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-[var(--text-secondary)]">Loading traces...</div>
        ) : filteredTraces.length === 0 ? (
          <div className="p-8 text-center text-[var(--text-secondary)]">No traces found matching filters</div>
        ) : (
          <div className="divide-y divide-[var(--border-color)]">
            {filteredTraces.map((trace) => (
              <TraceRow key={trace.id} trace={trace} onViewDetails={setSelectedTrace} />
            ))}
          </div>
        )}
      </div>

      {/* Trace Detail Panel */}
      {selectedTrace && (
        <TraceDetailPanel trace={selectedTrace} onClose={() => setSelectedTrace(null)} />
      )}
    </div>
  );
}
