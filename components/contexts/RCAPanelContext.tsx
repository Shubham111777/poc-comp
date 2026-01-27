'use client';

import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { RCAData, RootCause, CorrelatedMetric, LogSignal } from '@/types/rca';
import { generateRCASignals, calculateRCAScore, RCASignal } from '@/utils/rcaScoring';

// Convert RCASignal to RootCause
function signalToRootCause(signal: RCASignal, type: 'PRIMARY' | 'SECONDARY' | 'CONTEXTUAL'): RootCause {
  return {
    type,
    description: signal.description,
    timestamp: signal.timestamp,
    severity: signal.score >= 60 ? 'CRITICAL' : signal.score >= 30 ? 'HIGH' : 'MEDIUM',
    score: signal.score,
    evidence: signal.evidence,
  };
}

// Mock RCA data generator with scoring
function generateRCAData(
  type: 'SERVER' | 'NODE' | 'POD',
  id: string,
  name: string,
  health: 'CRITICAL' | 'DEGRADED',
  context?: Record<string, any>
): RCAData {
  const now = new Date();
  const startedAt = new Date(now.getTime() - (health === 'CRITICAL' ? 42 : 18) * 60 * 1000);
  const duration = health === 'CRITICAL' ? '42 minutes' : '18 minutes';

  // Generate signals using scoring logic
  const signals = generateRCASignals(type, health, context);
  const categorized = calculateRCAScore(signals);

  // Convert signals to RootCause
  const primaryCauses = categorized.primary.map(s => signalToRootCause(s, 'PRIMARY'));
  const secondarySignals = categorized.secondary.map(s => signalToRootCause(s, 'SECONDARY'));
  const contextualSignals = categorized.contextual.map(s => signalToRootCause(s, 'CONTEXTUAL'));

  // Generate correlated metrics
  const correlatedMetrics: CorrelatedMetric[] = signals
    .filter(s => s.type === 'METRIC')
    .slice(0, 3)
    .map(s => ({
      metric: s.evidence?.metric || 'Unknown metric',
      trend: s.score >= 40 ? 'SPIKE' : s.score >= 30 ? 'INCREASE' : 'INCREASE',
      timestamp: s.timestamp,
      value: 85 + Math.random() * 10,
      threshold: 80,
    }));

  // Generate log signals
  const relatedLogSignals: LogSignal[] = signals
    .filter(s => s.type === 'LOG')
    .slice(0, 3)
    .map(s => ({
      type: s.score >= 35 ? 'ERROR' : 'WARN',
      message: s.description,
      timestamp: s.timestamp,
      source: s.evidence?.log?.split(':')[0] || 'system',
      count: s.score >= 30 ? Math.floor(Math.random() * 10) + 5 : undefined,
    }));

  const baseData: RCAData = {
    health,
    duration,
    startedAt,
    primaryCauses,
    secondarySignals,
    contextualSignals,
    correlatedMetrics,
    relatedLogSignals,
  };

  if (type === 'SERVER') {
    return {
      ...baseData,
      serverId: id,
      serverName: name,
      kubernetesImpact: health === 'CRITICAL' ? {
        nodeName: 'node-07',
        nodeId: 'node-07',
        clusterName: 'prod-cluster-1',
        pressure: { cpu: false, memory: false, disk: true },
        podsAffected: [
          { podName: 'app-pod-1', namespace: 'default', restartCount: 2 },
          { podName: 'app-pod-2', namespace: 'default', restartCount: 1 },
        ],
      } : undefined,
    };
  } else if (type === 'NODE') {
    return {
      ...baseData,
      nodeId: id,
      nodeName: name,
      clusterId: context?.clusterId || 'prod-cluster-1',
      clusterName: context?.clusterName || 'Production Cluster 1',
      impact: {
        podsAffected: 5,
        servicesImpacted: ['Web Service A', 'API Gateway'],
      },
      kubernetesImpact: {
        nodeName: name,
        nodeId: id,
        clusterName: context?.clusterName || 'Production Cluster 1',
        pressure: { cpu: false, memory: false, disk: true },
        podsAffected: Array.from({ length: 5 }, (_, i) => ({
          podName: `pod-${i + 1}`,
          namespace: 'default',
          restartCount: Math.floor(Math.random() * 3) + 1,
        })),
      },
    };
  } else {
    // POD
    return {
      ...baseData,
      podId: id,
      podName: name,
      nodeId: context?.nodeId || 'node-07',
      nodeName: context?.nodeName || 'node-07',
      clusterId: context?.clusterId || 'prod-cluster-1',
      clusterName: context?.clusterName || 'Production Cluster 1',
      impact: {
        latencyIncrease: '150ms',
        servicesImpacted: ['App Service'],
      },
    };
  }
}

interface RCAPanelContextType {
  rcaData: RCAData | null;
  isVisible: boolean;
  showRCA: (type: 'SERVER' | 'NODE' | 'POD', id: string, name: string, health: 'CRITICAL' | 'DEGRADED', context?: Record<string, any>) => void;
  hideRCA: () => void;
}

const RCAPanelContext = createContext<RCAPanelContextType | undefined>(undefined);

export function RCAPanelProvider({ children }: { children: ReactNode }) {
  const [rcaData, setRcaData] = useState<RCAData | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  const showRCA = useCallback((
    type: 'SERVER' | 'NODE' | 'POD',
    id: string,
    name: string,
    health: 'CRITICAL' | 'DEGRADED',
    context?: Record<string, any>
  ) => {
    const data = generateRCAData(type, id, name, health, context);
    setRcaData(data);
    setIsVisible(true);
  }, []);

  const hideRCA = useCallback(() => {
    setIsVisible(false);
    setTimeout(() => {
      setRcaData(null);
    }, 300);
  }, []);

  return (
    <RCAPanelContext.Provider value={{ rcaData, isVisible, showRCA, hideRCA }}>
      {children}
    </RCAPanelContext.Provider>
  );
}

export function useRCAPanel() {
  const context = useContext(RCAPanelContext);
  if (context === undefined) {
    throw new Error('useRCAPanel must be used within a RCAPanelProvider');
  }
  return context;
}
