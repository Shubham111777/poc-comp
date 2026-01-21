'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import FlowDiagram from '@/components/flow/FlowDiagram';
import FlowDetailPanel from '@/components/flow/FlowDetailPanel';
import { FlowComponent, HealthStatus, Protocol, ConnectionType } from '@/types/flow';

// Enhanced mock data with clusters, HA pairs, protocols, certificates, DR routing, and control plane
const mockComponents: FlowComponent[] = [
  {
    id: 'ext-api-1',
    name: 'External API Consumer',
    checkpointId: 'CP-001',
    zone: 'External',
    layer: 'External',
    health: 'healthy',
    position: { x: 50, y: 200 },
    connections: [
      { targetId: 'glb-1', protocol: 'HTTPS', port: 443, type: 'data', label: 'HTTPS 443' }
    ],
    goldenSignals: {
      latency: { value: 45, unit: 'ms', trend: 'stable' },
      traffic: { value: 1250, unit: 'req/s', trend: 'up' },
      errorRate: { value: 0.1, unit: '%', trend: 'down' },
      saturation: { value: 65, unit: '%', trend: 'stable' },
    },
    ownership: {
      primary: 'External Team',
      secondary: 'Platform Team',
    },
    downstreamImpact: ['GLB', 'DMZ Firewall'],
    confidence: 98,
  },
  {
    id: 'glb-1',
    name: 'GLB (DR Routing)',
    checkpointId: 'CP-002',
    zone: 'External',
    layer: 'Infra',
    health: 'healthy',
    position: { x: 350, y: 200 },
    connections: [
      { targetId: 'fw-1', protocol: 'HTTPS', port: 443, type: 'data', label: 'HTTPS 443 (DC Route)' }
    ],
    goldenSignals: {
      latency: { value: 12, unit: 'ms', trend: 'stable' },
      traffic: { value: 1250, unit: 'req/s', trend: 'up' },
      errorRate: { value: 0.05, unit: '%', trend: 'stable' },
      saturation: { value: 45, unit: '%', trend: 'stable' },
    },
    ownership: {
      primary: 'Infrastructure Team',
      secondary: 'Network Team',
    },
    downstreamImpact: ['DMZ Firewall', 'NGINX Proxy'],
    confidence: 99,
    hostname: 'doapi.bank.com',
    drInfo: {
      isDR: true,
      site: 'DC',
      dcRoute: true,
      drRoute: true,
    },
  },
  {
    id: 'fw-1',
    name: 'DMZ Firewall (Perimeter)',
    checkpointId: 'CP-003',
    zone: 'DMZ',
    layer: 'Infra',
    health: 'degraded',
    position: { x: 650, y: 200 },
    connections: [
      { targetId: 'nginx-dmz-1', protocol: 'HTTPS', port: 443, type: 'data', label: 'HTTPS 443 to DMZ NGINX' }
    ],
    goldenSignals: {
      latency: { value: 8, unit: 'ms', trend: 'stable' },
      traffic: { value: 1245, unit: 'req/s', trend: 'up' },
      errorRate: { value: 2.3, unit: '%', trend: 'up' },
      saturation: { value: 78, unit: '%', trend: 'up' },
    },
    ownership: {
      primary: 'Security Team',
      secondary: 'Infrastructure Team',
    },
    downstreamImpact: ['NGINX Proxy', 'Mule Gateway'],
    confidence: 95,
  },
  {
    id: 'nginx-dmz-1',
    name: 'DMZ NGINX Proxy',
    checkpointId: 'CP-004',
    zone: 'DMZ',
    layer: 'DevOps',
    health: 'healthy',
    position: { x: 950, y: 200 },
    connections: [
      { targetId: 'gateway-proxy-ha', protocol: 'HTTPS', port: 443, type: 'data', label: 'HTTPS 443' },
      { targetId: 'swg-1', protocol: 'HTTPS', port: 443, type: 'data', label: 'HTTPS 443' }
    ],
    goldenSignals: {
      latency: { value: 15, unit: 'ms', trend: 'stable' },
      traffic: { value: 1210, unit: 'req/s', trend: 'up' },
      errorRate: { value: 0.2, unit: '%', trend: 'stable' },
      saturation: { value: 55, unit: '%', trend: 'stable' },
    },
    ownership: {
      primary: 'DevOps Team',
      secondary: 'Platform Team',
    },
    downstreamImpact: ['Mule Gateway', 'EAPI'],
    confidence: 97,
    hostname: 'sagdcbank.com',
    listenerPort: 443,
    certificateInfo: {
      hasTLS: true,
      tlsTermination: true,
      hostnames: ['sagdcbank.com'],
      certificateExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    },
  },
  {
    id: 'gateway-proxy-ha',
    name: 'Gateway Proxy HA Pair',
    checkpointId: 'CP-004A',
    zone: 'DMZ',
    layer: 'Infra',
    health: 'healthy',
    position: { x: 1250, y: 100 },
    connections: [
      { targetId: 'mule-gw-1', protocol: 'HTTPS', port: 443, type: 'data', label: 'HTTPS 443' },
      { targetId: 'mule-gw-2', protocol: 'HTTPS', port: 443, type: 'data', label: 'HTTPS 443' }
    ],
    goldenSignals: {
      latency: { value: 10, unit: 'ms', trend: 'stable' },
      traffic: { value: 1200, unit: 'req/s', trend: 'up' },
      errorRate: { value: 0.1, unit: '%', trend: 'stable' },
      saturation: { value: 50, unit: '%', trend: 'stable' },
    },
    ownership: {
      primary: 'Infrastructure Team',
      secondary: 'Network Team',
    },
    downstreamImpact: ['Mule Gateway 1', 'Mule Gateway 2'],
    confidence: 99,
    ipAddress: '10.20.30.40',
    haInfo: {
      isHA: true,
      vip: '10.20.30.40',
      primaryId: 'gateway-proxy-primary',
      standbyId: 'gateway-proxy-standby',
      activeInstance: 'primary',
    },
  },
  {
    id: 'mule-gw-1',
    name: 'Mule Gateway 1',
    checkpointId: 'CP-005',
    zone: 'DMZ',
    layer: 'Middleware',
    health: 'healthy',
    position: { x: 1550, y: 80 },
    connections: [
      { targetId: 'nginx-mz-1', protocol: 'HTTPS', port: 443, type: 'data', label: 'HTTPS 443' },
      { targetId: 'control-plane', protocol: 'MTLS', port: 443, type: 'control', label: 'MTLS (Control)' }
    ],
    goldenSignals: {
      latency: { value: 25, unit: 'ms', trend: 'stable' },
      traffic: { value: 600, unit: 'req/s', trend: 'up' },
      errorRate: { value: 0.3, unit: '%', trend: 'stable' },
      saturation: { value: 60, unit: '%', trend: 'stable' },
    },
    ownership: {
      primary: 'Integration Team',
      secondary: 'Platform Team',
    },
    downstreamImpact: ['MZ NGINX', 'EAPI'],
    confidence: 96,
    hostname: 'sagdcbank.com',
    listenerPort: 443,
    certificateInfo: {
      hasTLS: true,
      tlsTermination: true,
      hostnames: ['sagdcbank.com'],
    },
  },
  {
    id: 'mule-gw-2',
    name: 'Mule Gateway 2',
    checkpointId: 'CP-005B',
    zone: 'DMZ',
    layer: 'Middleware',
    health: 'healthy',
    position: { x: 1550, y: 280 },
    connections: [
      { targetId: 'nginx-mz-1', protocol: 'HTTPS', port: 443, type: 'data', label: 'HTTPS 443' },
      { targetId: 'control-plane', protocol: 'MTLS', port: 443, type: 'control', label: 'MTLS (Control)' }
    ],
    goldenSignals: {
      latency: { value: 28, unit: 'ms', trend: 'stable' },
      traffic: { value: 600, unit: 'req/s', trend: 'up' },
      errorRate: { value: 0.2, unit: '%', trend: 'stable' },
      saturation: { value: 58, unit: '%', trend: 'stable' },
    },
    ownership: {
      primary: 'Integration Team',
      secondary: 'Platform Team',
    },
    downstreamImpact: ['MZ NGINX', 'EAPI'],
    confidence: 96,
    hostname: 'sagdcbank.com',
    listenerPort: 443,
    certificateInfo: {
      hasTLS: true,
      tlsTermination: true,
      hostnames: ['sagdcbank.com'],
    },
  },
  {
    id: 'swg-1',
    name: 'Secure Web Gateway (SWG)',
    checkpointId: 'CP-004B',
    zone: 'DMZ',
    layer: 'Infra',
    health: 'healthy',
    position: { x: 1250, y: 300 },
    connections: [
      { targetId: 'control-plane', protocol: 'MTLS', port: 443, type: 'control', label: 'MTLS (Control)' }
    ],
    goldenSignals: {
      latency: { value: 12, unit: 'ms', trend: 'stable' },
      traffic: { value: 850, unit: 'req/s', trend: 'up' },
      errorRate: { value: 0.1, unit: '%', trend: 'stable' },
      saturation: { value: 45, unit: '%', trend: 'stable' },
    },
    ownership: {
      primary: 'Security Team',
      secondary: 'Infrastructure Team',
    },
    downstreamImpact: ['Control Plane'],
    confidence: 98,
    hostname: 'sagdcbank.com',
    listenerPort: 8080,
    certificateInfo: {
      hasTLS: true,
      tlsTermination: true,
    },
  },
  {
    id: 'nginx-mz-1',
    name: 'MZ NGINX Proxy',
    checkpointId: 'CP-006',
    zone: 'MZ',
    layer: 'DevOps',
    health: 'healthy',
    position: { x: 1650, y: 150 },
    connections: [
      { targetId: 'mule-gw-cluster', protocol: 'HTTPS', port: 443, type: 'data', label: 'HTTPS 443' },
      { targetId: 'eapi-cluster', protocol: 'HTTP', port: 8081, type: 'data', label: 'HTTP 8081' },
      { targetId: 'control-plane', protocol: 'MTLS', port: 443, type: 'control', label: 'MTLS (Control)' }
    ],
    goldenSignals: {
      latency: { value: 18, unit: 'ms', trend: 'stable' },
      traffic: { value: 1200, unit: 'req/s', trend: 'up' },
      errorRate: { value: 0.15, unit: '%', trend: 'stable' },
      saturation: { value: 52, unit: '%', trend: 'stable' },
    },
    ownership: {
      primary: 'DevOps Team',
      secondary: 'Platform Team',
    },
    downstreamImpact: ['Mule Gateway Cluster', 'EAPI Cluster'],
    confidence: 97,
    hostname: 'dingres.bank.com',
    listenerPort: 443,
    certificateInfo: {
      hasTLS: true,
      tlsTermination: true,
      hostnames: ['dingres.bank.com'],
      certificateExpiry: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days
    },
  },
  {
    id: 'mule-gw-cluster',
    name: 'Mule Gateway Cluster',
    checkpointId: 'CP-007',
    zone: 'MZ',
    layer: 'Middleware',
    health: 'healthy',
    position: { x: 1950, y: 80 },
    connections: [
      { targetId: 'papi-cluster', protocol: 'HTTP', port: 8081, type: 'data', label: 'HTTP 8081' },
      { targetId: 'sapi-cluster', protocol: 'HTTP', port: 8081, type: 'data', label: 'HTTP 8081' },
      { targetId: 'control-plane', protocol: 'MTLS', port: 443, type: 'control', label: 'MTLS (Control)' }
    ],
    goldenSignals: {
      latency: { value: 30, unit: 'ms', trend: 'stable' },
      traffic: { value: 1150, unit: 'req/s', trend: 'up' },
      errorRate: { value: 0.25, unit: '%', trend: 'stable' },
      saturation: { value: 62, unit: '%', trend: 'stable' },
    },
    ownership: {
      primary: 'Integration Team',
      secondary: 'Platform Team',
    },
    downstreamImpact: ['PAPI Cluster', 'SAPI Cluster'],
    confidence: 96,
    hostname: 'dingres.bank.com',
    listenerPort: 8081,
    clusterInfo: {
      isCluster: true,
      instanceCount: 4,
      healthyCount: 4,
      pods: [
        { id: 'pod-1', name: 'Mule GW Pod 1', health: 'healthy' },
        { id: 'pod-2', name: 'Mule GW Pod 2', health: 'healthy' },
        { id: 'pod-3', name: 'Mule GW Pod 3', health: 'healthy' },
        { id: 'pod-4', name: 'Mule GW Pod 4', health: 'healthy' },
      ],
    },
  },
  {
    id: 'eapi-cluster',
    name: 'EAPI Cluster (KB Pods)',
    checkpointId: 'CP-008',
    zone: 'MZ',
    layer: 'App',
    health: 'down',
    position: { x: 1950, y: 240 },
    connections: [
      { targetId: 'mq-1', protocol: 'HTTP', port: 8081, type: 'data', label: 'HTTP 8081' },
      { targetId: 'backend-1', protocol: 'HTTP', port: 8080, type: 'data', label: 'HTTP 8080' },
      { targetId: 'control-plane', protocol: 'MTLS', port: 443, type: 'control', label: 'MTLS (Control)' }
    ],
    goldenSignals: {
      latency: { value: 0, unit: 'ms', trend: 'down' },
      traffic: { value: 0, unit: 'req/s', trend: 'down' },
      errorRate: { value: 100, unit: '%', trend: 'up' },
      saturation: { value: 0, unit: '%', trend: 'down' },
    },
    ownership: {
      primary: 'EAPI Team',
      secondary: 'Platform Team',
    },
    downstreamImpact: ['Message Queue', 'Backend Services'],
    confidence: 100,
    hostname: 'dingres.bank.com',
    listenerPort: 8081,
    clusterInfo: {
      isCluster: true,
      instanceCount: 4,
      healthyCount: 0,
      pods: [
        { id: 'eapi-pod-1', name: 'EAPI Pod 1', health: 'down' },
        { id: 'eapi-pod-2', name: 'EAPI Pod 2', health: 'down' },
        { id: 'eapi-pod-3', name: 'EAPI Pod 3', health: 'down' },
        { id: 'eapi-pod-4', name: 'EAPI Pod 4', health: 'down' },
      ],
    },
  },
  {
    id: 'papi-cluster',
    name: 'PAPI Cluster (KB Pods)',
    checkpointId: 'CP-009',
    zone: 'MZ',
    layer: 'App',
    health: 'healthy',
    position: { x: 1950, y: 400 },
    connections: [
      { targetId: 'mq-2', protocol: 'HTTP', port: 8081, type: 'data', label: 'HTTP 8081' },
      { targetId: 'control-plane', protocol: 'MTLS', port: 443, type: 'control', label: 'MTLS (Control)' }
    ],
    goldenSignals: {
      latency: { value: 35, unit: 'ms', trend: 'stable' },
      traffic: { value: 450, unit: 'req/s', trend: 'up' },
      errorRate: { value: 0.1, unit: '%', trend: 'stable' },
      saturation: { value: 50, unit: '%', trend: 'stable' },
    },
    ownership: {
      primary: 'PAPI Team',
      secondary: 'Platform Team',
    },
    downstreamImpact: ['Message Queue'],
    confidence: 98,
    hostname: 'dingres.bank.com',
    listenerPort: 8081,
    clusterInfo: {
      isCluster: true,
      instanceCount: 4,
      healthyCount: 4,
      pods: [
        { id: 'papi-pod-1', name: 'PAPI Pod 1', health: 'healthy' },
        { id: 'papi-pod-2', name: 'PAPI Pod 2', health: 'healthy' },
        { id: 'papi-pod-3', name: 'PAPI Pod 3', health: 'healthy' },
        { id: 'papi-pod-4', name: 'PAPI Pod 4', health: 'healthy' },
      ],
    },
  },
  {
    id: 'sapi-cluster',
    name: 'SAPI Cluster (KB Pods)',
    checkpointId: 'CP-010',
    zone: 'MZ',
    layer: 'App',
    health: 'healthy',
    position: { x: 1950, y: 560 },
    connections: [
      { targetId: 'backend-2', protocol: 'HTTP', port: 8080, type: 'data', label: 'HTTP 8080' },
      { targetId: 'control-plane', protocol: 'MTLS', port: 443, type: 'control', label: 'MTLS (Control)' }
    ],
    goldenSignals: {
      latency: { value: 28, unit: 'ms', trend: 'stable' },
      traffic: { value: 380, unit: 'req/s', trend: 'up' },
      errorRate: { value: 0.15, unit: '%', trend: 'stable' },
      saturation: { value: 48, unit: '%', trend: 'stable' },
    },
    ownership: {
      primary: 'SAPI Team',
      secondary: 'Platform Team',
    },
    downstreamImpact: ['Backend Services'],
    confidence: 97,
    hostname: 'dingres.bank.com',
    listenerPort: 8081,
    clusterInfo: {
      isCluster: true,
      instanceCount: 4,
      healthyCount: 4,
      pods: [
        { id: 'sapi-pod-1', name: 'SAPI Pod 1', health: 'healthy' },
        { id: 'sapi-pod-2', name: 'SAPI Pod 2', health: 'healthy' },
        { id: 'sapi-pod-3', name: 'SAPI Pod 3', health: 'healthy' },
        { id: 'sapi-pod-4', name: 'SAPI Pod 4', health: 'healthy' },
      ],
    },
  },
  {
    id: 'mq-1',
    name: 'RH AMQ Queue',
    checkpointId: 'CP-011',
    zone: 'Internal',
    layer: 'Middleware',
    health: 'degraded',
    position: { x: 2250, y: 240 },
    connections: [
      { targetId: 'backend-1', protocol: 'HTTP', port: 8080, type: 'data', label: 'HTTP 8080' }
    ],
    goldenSignals: {
      latency: { value: 120, unit: 'ms', trend: 'up' },
      traffic: { value: 0, unit: 'msgs/s', trend: 'down' },
      errorRate: { value: 5.2, unit: '%', trend: 'up' },
      saturation: { value: 85, unit: '%', trend: 'up' },
    },
    ownership: {
      primary: 'Middleware Team',
      secondary: 'Platform Team',
    },
    downstreamImpact: ['Backend Services'],
    confidence: 92,
  },
  {
    id: 'mq-2',
    name: 'RH AMQ Queue 2',
    checkpointId: 'CP-012',
    zone: 'Internal',
    layer: 'Middleware',
    health: 'healthy',
    position: { x: 2250, y: 400 },
    connections: [
      { targetId: 'backend-2', protocol: 'HTTP', port: 8080, type: 'data', label: 'HTTP 8080' }
    ],
    goldenSignals: {
      latency: { value: 45, unit: 'ms', trend: 'stable' },
      traffic: { value: 420, unit: 'msgs/s', trend: 'up' },
      errorRate: { value: 0.2, unit: '%', trend: 'stable' },
      saturation: { value: 55, unit: '%', trend: 'stable' },
    },
    ownership: {
      primary: 'Middleware Team',
      secondary: 'Platform Team',
    },
    downstreamImpact: ['Backend Services'],
    confidence: 96,
  },
  {
    id: 'backend-1',
    name: 'Backend Service 1',
    checkpointId: 'CP-013',
    zone: 'Internal',
    layer: 'App',
    health: 'degraded',
    position: { x: 2550, y: 240 },
    connections: [],
    goldenSignals: {
      latency: { value: 250, unit: 'ms', trend: 'up' },
      traffic: { value: 0, unit: 'req/s', trend: 'down' },
      errorRate: { value: 15.5, unit: '%', trend: 'up' },
      saturation: { value: 90, unit: '%', trend: 'up' },
    },
    ownership: {
      primary: 'Backend Team',
      secondary: 'Platform Team',
    },
    downstreamImpact: [],
    confidence: 88,
  },
  {
    id: 'backend-2',
    name: 'Backend Service 2',
    checkpointId: 'CP-014',
    zone: 'Internal',
    layer: 'App',
    health: 'healthy',
    position: { x: 2550, y: 560 },
    connections: [],
    goldenSignals: {
      latency: { value: 85, unit: 'ms', trend: 'stable' },
      traffic: { value: 380, unit: 'req/s', trend: 'up' },
      errorRate: { value: 0.3, unit: '%', trend: 'stable' },
      saturation: { value: 65, unit: '%', trend: 'stable' },
    },
    ownership: {
      primary: 'Backend Team',
      secondary: 'Platform Team',
    },
    downstreamImpact: [],
    confidence: 95,
  },
  {
    id: 'control-plane',
    name: 'DC Mule Control Plane',
    checkpointId: 'CP-015',
    zone: 'MZ',
    layer: 'Control',
    health: 'healthy',
    position: { x: 2750, y: 150 },
    connections: [],
    goldenSignals: {
      latency: { value: 5, unit: 'ms', trend: 'stable' },
      traffic: { value: 50, unit: 'req/s', trend: 'stable' },
      errorRate: { value: 0, unit: '%', trend: 'stable' },
      saturation: { value: 30, unit: '%', trend: 'stable' },
    },
    ownership: {
      primary: 'Platform Team',
      secondary: 'Infrastructure Team',
    },
    downstreamImpact: [],
    confidence: 99,
    isControlPlane: true,
  },
];

export default function SystemFlowPage() {
  const searchParams = useSearchParams();
  const [selectedComponent, setSelectedComponent] = useState<FlowComponent | null>(null);
  const [hoveredComponent, setHoveredComponent] = useState<string | null>(null);

  // Handle component selection from query params (e.g., from "View in Flow" buttons)
  useEffect(() => {
    const componentId = searchParams.get('component');
    if (componentId) {
      const component = mockComponents.find(c => c.id === componentId);
      if (component) {
        setSelectedComponent(component);
      }
    }
  }, [searchParams]);

  // Calculate flow health score
  const healthyCount = mockComponents.filter(c => c.health === 'healthy').length;
  const degradedCount = mockComponents.filter(c => c.health === 'degraded').length;
  const downCount = mockComponents.filter(c => c.health === 'down').length;
  const flowHealthScore = Math.round(
    ((healthyCount * 100 + degradedCount * 50) / mockComponents.length)
  );

  // Probable root cause analysis
  const probableRootCause = mockComponents.find(c => c.health === 'down') || 
                           mockComponents.find(c => c.health === 'degraded');
  const rootCauseConfidence = probableRootCause ? 
    (probableRootCause.health === 'down' ? 95 : 75) : 0;

  const handleComponentHover = (componentId: string | null) => {
    setHoveredComponent(componentId);
    if (componentId) {
      const component = mockComponents.find(c => c.id === componentId);
      if (component) {
        setSelectedComponent(component);
      }
    }
  };

  const handleComponentClick = (componentId: string) => {
    const component = mockComponents.find(c => c.id === componentId);
    if (component) {
      setSelectedComponent(component);
    }
  };

  return (
    <div className="flex h-full">
      {/* Left Detail Panel - 20% */}
      <div className="w-[20%] border-r border-[var(--border-color)] overflow-y-auto bg-[var(--background)]">
        <FlowDetailPanel
          component={selectedComponent}
          flowHealthScore={flowHealthScore}
          probableRootCause={probableRootCause}
          rootCauseConfidence={rootCauseConfidence}
          components={mockComponents}
        />
      </div>

      {/* Right Flow Diagram Canvas - 80% */}
      <div className="flex-1 overflow-hidden bg-gray-50 dark:bg-gray-900 relative">
        <FlowDiagram
          components={mockComponents}
          selectedComponentId={selectedComponent?.id || null}
          hoveredComponentId={hoveredComponent}
          onComponentHover={handleComponentHover}
          onComponentClick={handleComponentClick}
        />
      </div>
    </div>
  );
}
