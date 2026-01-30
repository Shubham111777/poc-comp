'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { 
  GlobalAPIHealthScore, 
  RealTimeImpactSummary, 
  SLASummary,
  APIEndpointHotspot,
  ErrorGroup,
  DependencyContribution,
  APIInventoryItem
} from '@/types/apiObservability';
import { LogEntry, LogLevel } from '@/types/logs';
import LineChart from '@/components/charts/LineChart';
import ProblemCentricView from '@/components/apiObservability/ProblemCentricView';
import BusinessImpactView from '@/components/apiObservability/BusinessImpactView';
import ClientAnalysisView from '@/components/apiObservability/ClientAnalysisView';
import ZoneImpactView from '@/components/apiObservability/ZoneImpactView';
import ChangeIntelligenceView from '@/components/apiObservability/ChangeIntelligenceView';
import IncidentTimelineView from '@/components/apiObservability/IncidentTimelineView';
import AlertDeduplicationView from '@/components/apiObservability/AlertDeduplicationView';
import APIContractView from '@/components/apiObservability/APIContractView';
import SecuritySignalsView from '@/components/apiObservability/SecuritySignalsView';
import GuidedWorkflowView from '@/components/apiObservability/GuidedWorkflowView';
import AutoRemediationView from '@/components/apiObservability/AutoRemediationView';

// ==================== MOCK DATA GENERATORS ====================

const generateHealthScore = (): GlobalAPIHealthScore => {
  const slaBreaches = Math.random() * 2;
  const p95Deviation = Math.random() * 15;
  const errorAnomaly = Math.random() * 5;
  const impacted = Math.random() * 10;
  
  const score = Math.max(0, Math.min(100, 100 - (slaBreaches * 10) - (p95Deviation * 2) - (errorAnomaly * 3) - (impacted * 2)));
  
  let status: 'healthy' | 'degraded' | 'critical';
  if (score >= 90) status = 'healthy';
  else if (score >= 70) status = 'degraded';
  else status = 'critical';
  
  return {
    score: Math.round(score),
    status,
    factors: {
      slaBreaches: Math.round(slaBreaches * 10) / 10,
      p95LatencyDeviation: Math.round(p95Deviation * 10) / 10,
      errorRateAnomaly: Math.round(errorAnomaly * 10) / 10,
      impactedRequestsPercent: Math.round(impacted * 10) / 10,
    },
    lastUpdated: new Date(),
  };
};

const generateImpactSummary = (): RealTimeImpactSummary => {
  return {
    requestsPerMinute: Math.round(45000 + Math.random() * 5000),
    impactedRequestsPercent: Math.round((Math.random() * 5) * 10) / 10,
    errorRatePercent: Math.round((Math.random() * 2) * 10) / 10,
    p95Latency: Math.round(85 + Math.random() * 20),
    timestamp: new Date(),
  };
};

const generateSLASummary = (): SLASummary => {
  const compliance = 99.5 + Math.random() * 0.4;
  const errorBudget = Math.max(0, 100 - (100 - compliance) * 10);
  const hasBreach = compliance < 99.9;
  
  return {
    slaTarget: 99.9,
    currentCompliance: Math.round(compliance * 100) / 100,
    errorBudgetRemaining: Math.round(errorBudget * 10) / 10,
    activeBreach: hasBreach,
    breachDetails: hasBreach ? {
      startTime: new Date(Date.now() - 30 * 60 * 1000),
      duration: 30,
      affectedEndpoints: ['/api/v1/users', '/api/v1/orders'],
    } : undefined,
  };
};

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

const generateInventory = (): APIInventoryItem[] => {
  const apis = [
    { name: 'User Management API', endpoint: '/api/v1/users', service: 'user-service', owner: 'Team Alpha', runtime: 'Java 17' },
    { name: 'Order Processing API', endpoint: '/api/v1/orders', service: 'order-service', owner: 'Team Beta', runtime: 'Node.js 20' },
    { name: 'Product Catalog API', endpoint: '/api/v1/products', service: 'product-service', owner: 'Team Gamma', runtime: 'Python 3.11' },
    { name: 'Payment Gateway API', endpoint: '/api/v1/payments', service: 'payment-service', owner: 'Team Delta', runtime: 'Java 17' },
    { name: 'Authentication API', endpoint: '/api/v1/auth', service: 'auth-service', owner: 'Team Alpha', runtime: 'Go 1.21' },
    { name: 'Inventory API', endpoint: '/api/v1/inventory', service: 'inventory-service', owner: 'Team Beta', runtime: 'Java 17' },
    { name: 'Notification API', endpoint: '/api/v1/notifications', service: 'notification-service', owner: 'Team Gamma', runtime: 'Node.js 20' },
    { name: 'Reporting API', endpoint: '/api/v1/reports', service: 'reporting-service', owner: 'Team Delta', runtime: 'Python 3.11' },
    { name: 'Analytics API', endpoint: '/api/v1/analytics', service: 'analytics-service', owner: 'Team Alpha', runtime: 'Go 1.21' },
    { name: 'Legacy API v2', endpoint: '/api/v2/legacy', service: 'legacy-service', owner: 'Team Maintenance', runtime: 'Java 8' },
  ];

  return apis.map((api, idx) => {
    const traffic = idx < 8 ? Math.round(10000 + Math.random() * 90000) : Math.round(Math.random() * 100);
    const lastSeen = new Date(Date.now() - (idx * 30 + Math.random() * 60) * 60 * 1000);
    const hasSLA = idx < 7;
    const isNew = idx === 8;
    const isUnused = idx === 9;
    
    let health: 'healthy' | 'degraded' | 'critical';
    if (idx === 0) health = 'critical';
    else if (idx === 1 || idx === 2) health = 'degraded';
    else health = 'healthy';

    return {
      name: api.name,
      endpoint: api.endpoint,
      service: api.service,
      owner: api.owner,
      runtime: api.runtime,
      lastSeen,
      trafficLast24h: traffic,
      slaDefined: hasSLA,
      currentHealth: health,
      isNewlyDiscovered: isNew,
      isUnused,
    };
  });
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

// Generate API-related logs for RTA section
const generateAPILogs = (): LogEntry[] => {
  const logs: LogEntry[] = [];
  const now = new Date();
  const services = ['user-service', 'order-service', 'payment-service', 'auth-service'];
  const endpoints = ['/api/v1/users', '/api/v1/orders', '/api/v1/payments', '/api/v1/auth/login'];
  const servers = ['api-server-01', 'api-server-02', 'api-server-03'];
  
  const logMessages = [
    { level: 'ERROR' as LogLevel, message: 'Database connection pool exhausted - retrying...' },
    { level: 'ERROR' as LogLevel, message: 'External API timeout after 5s - /api/v1/payments' },
    { level: 'WARN' as LogLevel, message: 'High latency detected: P95 = 250ms for /api/v1/users' },
    { level: 'INFO' as LogLevel, message: 'Request processed successfully - traceId: abc123' },
    { level: 'ERROR' as LogLevel, message: 'Validation failed: Invalid request payload' },
    { level: 'WARN' as LogLevel, message: 'Rate limit approaching: 90% of quota used' },
    { level: 'INFO' as LogLevel, message: 'Cache hit rate: 85% - performance optimal' },
    { level: 'ERROR' as LogLevel, message: 'Authentication failed: Invalid token' },
  ];

  for (let i = 0; i < 8; i++) {
    const timestamp = new Date(now.getTime() - (7 - i) * 2 * 60000); // 2 minute intervals
    const logMsg = logMessages[i];
    const service = services[Math.floor(Math.random() * services.length)];
    const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
    const server = servers[Math.floor(Math.random() * servers.length)];
    const traceId = `trace-${Math.random().toString(36).substr(2, 9)}`;

    logs.push({
      id: `api-log-${i}`,
      timestamp,
      level: logMsg.level,
      component: service,
      host: server,
      message: logMsg.message,
      raw: `[${timestamp.toISOString()}] ${logMsg.level} ${service}: ${logMsg.message} | endpoint=${endpoint} | traceId=${traceId}`,
    });
  }

  return logs;
};

// ==================== DEFAULT VALUES ====================

const defaultHealthScore: GlobalAPIHealthScore = {
  score: 75,
  status: 'degraded',
  factors: {
    slaBreaches: 1.2,
    p95LatencyDeviation: 8.5,
    errorRateAnomaly: 2.3,
    impactedRequestsPercent: 4.1,
  },
  lastUpdated: new Date(),
};

const defaultImpactSummary: RealTimeImpactSummary = {
  requestsPerMinute: 47500,
  impactedRequestsPercent: 3.2,
  errorRatePercent: 1.1,
  p95Latency: 95,
  timestamp: new Date(),
};

const defaultSLASummary: SLASummary = {
  slaTarget: 99.9,
  currentCompliance: 99.7,
  errorBudgetRemaining: 85.5,
  activeBreach: false,
};

// ==================== MAIN COMPONENT ====================

export default function APIObservabilityPage() {
  const router = useRouter();
  
  // Overview State
  const [healthScore, setHealthScore] = useState<GlobalAPIHealthScore>(defaultHealthScore);
  const [impactSummary, setImpactSummary] = useState<RealTimeImpactSummary>(defaultImpactSummary);
  const [slaSummary, setSlaSummary] = useState<SLASummary>(defaultSLASummary);

  // Monitoring State
  const [hotspots, setHotspots] = useState<APIEndpointHotspot[]>([]);
  const [errorGroups, setErrorGroups] = useState<ErrorGroup[]>([]);
  const [selectedEndpoint, setSelectedEndpoint] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'impact' | 'latency' | 'error'>('impact');

  // RTA State
  const [rtaLogs, setRtaLogs] = useState<LogEntry[]>([]);
  const [streamingMetrics, setStreamingMetrics] = useState({
    requestsProcessed: 0,
    anomaliesDetected: 0,
    baselineUpdates: 0,
    lastUpdate: new Date(),
  });

  // API List State
  const [inventory, setInventory] = useState<APIInventoryItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'no_sla' | 'new' | 'unused'>('all');

  useEffect(() => {
    // Initialize all data
    setHealthScore(generateHealthScore());
    setImpactSummary(generateImpactSummary());
    setSlaSummary(generateSLASummary());
    setHotspots(generateHotspots());
    setErrorGroups(generateErrorGroups());
    setInventory(generateInventory());
    setRtaLogs(generateAPILogs());
    setStreamingMetrics({
      requestsProcessed: Math.round(45000 + Math.random() * 5000),
      anomaliesDetected: Math.round(Math.random() * 5),
      baselineUpdates: Math.round(Math.random() * 3),
      lastUpdate: new Date(),
    });

    // Update every 5 seconds
    const interval = setInterval(() => {
      setHealthScore(generateHealthScore());
      setImpactSummary(generateImpactSummary());
      setSlaSummary(generateSLASummary());
      setHotspots(generateHotspots());
      setErrorGroups(generateErrorGroups());
      setRtaLogs(generateAPILogs());
      setStreamingMetrics({
        requestsProcessed: Math.round(45000 + Math.random() * 5000),
        anomaliesDetected: Math.round(Math.random() * 5),
        baselineUpdates: Math.round(Math.random() * 3),
        lastUpdate: new Date(),
      });
    }, 5000);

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

  const filteredInventory = inventory.filter(item => {
    switch (filter) {
      case 'no_sla':
        return !item.slaDefined;
      case 'new':
        return item.isNewlyDiscovered;
      case 'unused':
        return item.isUnused;
      default:
        return true;
    }
  });

  // Helper functions
  const getHealthColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'text-green-600';
      case 'degraded':
        return 'text-yellow-600';
      case 'critical':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getHealthBgColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-50 border-green-200';
      case 'degraded':
        return 'bg-yellow-50 border-yellow-200';
      case 'critical':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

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

  const getLogLevelColor = (level: LogLevel) => {
    switch (level) {
      case 'ERROR':
        return 'text-red-600';
      case 'WARN':
        return 'text-yellow-600';
      case 'INFO':
        return 'text-blue-600';
      case 'DEBUG':
        return 'text-gray-600';
      default:
        return 'text-gray-600';
    }
  };

  const handleViewLogs = () => {
    const params = new URLSearchParams();
    params.set('component', 'api');
    params.set('severity', 'ERROR,WARN');
    params.set('timeRange', '1h');
    params.set('keyword', 'api');
    router.push(`/logs?${params.toString()}`);
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">API Observability</h1>
        <p className="text-sm text-(--text-secondary)">
          Complete API health, monitoring, and inventory in one view
        </p>
      </div>

      {/* ==================== SECTION 1: OVERVIEW (MOST IMPORTANT) ==================== */}
      <section className="space-y-6">
        <div className="border-b-2 border-blue-600 pb-2">
          <h2 className="text-2xl font-bold">1. Overview - Health & Impact</h2>
          <p className="text-sm text-(--text-secondary) mt-1">
            Answer: "Are users impacted right now?" (Most Critical)
          </p>
        </div>

        {/* Global API Health Score */}
        <div className={`border-2 rounded-lg p-6 ${getHealthBgColor(healthScore.status)}`}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold mb-1">Global API Health Score</h3>
              <p className="text-xs text-(--text-secondary)">
                Calculated from SLA breaches, latency deviations, error anomalies, and request impact
              </p>
            </div>
            <div className={`text-5xl font-bold ${getHealthColor(healthScore.status)}`}>
              {healthScore.score}
            </div>
          </div>
          
          <div className="grid grid-cols-4 gap-4 mt-4">
            <div>
              <div className="text-xs text-(--text-secondary) mb-1">SLA Breaches</div>
              <div className="text-lg font-semibold">{healthScore.factors.slaBreaches}</div>
            </div>
            <div>
              <div className="text-xs text-(--text-secondary) mb-1">P95 Latency Deviation</div>
              <div className="text-lg font-semibold">{healthScore.factors.p95LatencyDeviation}%</div>
            </div>
            <div>
              <div className="text-xs text-(--text-secondary) mb-1">Error Rate Anomaly</div>
              <div className="text-lg font-semibold">{healthScore.factors.errorRateAnomaly}%</div>
            </div>
            <div>
              <div className="text-xs text-(--text-secondary) mb-1">Impacted Requests</div>
              <div className="text-lg font-semibold">{healthScore.factors.impactedRequestsPercent}%</div>
            </div>
          </div>
          
          <div className="mt-4 text-xs text-(--text-secondary)">
            Last updated: {healthScore.lastUpdated.toLocaleTimeString()}
          </div>
        </div>

        {/* Real-Time Impact Summary */}
        <div className="bg-white border border-(--border-color) rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Real-Time Impact Summary</h3>
          <div className="grid grid-cols-4 gap-6">
            <div>
              <div className="text-xs text-(--text-secondary) mb-2">Requests per Minute</div>
              <div className="text-3xl font-bold">{impactSummary.requestsPerMinute.toLocaleString()}</div>
              <div className="text-xs text-green-600 mt-1">↑ 2.3%</div>
            </div>
            <div>
              <div className="text-xs text-(--text-secondary) mb-2">% Impacted Requests</div>
              <div className={`text-3xl font-bold ${
                impactSummary.impactedRequestsPercent > 5 ? 'text-red-600' : 
                impactSummary.impactedRequestsPercent > 2 ? 'text-yellow-600' : 
                'text-green-600'
              }`}>
                {impactSummary.impactedRequestsPercent}%
              </div>
              <div className="text-xs text-(--text-secondary) mt-1">Request-weighted</div>
            </div>
            <div>
              <div className="text-xs text-(--text-secondary) mb-2">Error Rate</div>
              <div className={`text-3xl font-bold ${
                impactSummary.errorRatePercent > 1 ? 'text-red-600' : 
                impactSummary.errorRatePercent > 0.5 ? 'text-yellow-600' : 
                'text-green-600'
              }`}>
                {impactSummary.errorRatePercent}%
              </div>
              <div className="text-xs text-(--text-secondary) mt-1">Last minute</div>
            </div>
            <div>
              <div className="text-xs text-(--text-secondary) mb-2">P95 Latency</div>
              <div className={`text-3xl font-bold ${
                impactSummary.p95Latency > 200 ? 'text-red-600' : 
                impactSummary.p95Latency > 100 ? 'text-yellow-600' : 
                'text-green-600'
              }`}>
                {impactSummary.p95Latency}ms
              </div>
              <div className="text-xs text-(--text-secondary) mt-1">95th percentile</div>
            </div>
          </div>
          <div className="mt-4 text-xs text-(--text-secondary)">
            Updated: {impactSummary.timestamp.toLocaleTimeString()}
          </div>
        </div>

        {/* SLA / SLO Summary */}
        <div className="bg-white border border-(--border-color) rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">SLA / SLO Summary</h3>
            {slaSummary.activeBreach && (
              <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">
                ACTIVE BREACH
              </span>
            )}
          </div>
          
          <div className="grid grid-cols-4 gap-6">
            <div>
              <div className="text-xs text-(--text-secondary) mb-2">SLA Target</div>
              <div className="text-2xl font-bold">{slaSummary.slaTarget}%</div>
            </div>
            <div>
              <div className="text-xs text-(--text-secondary) mb-2">Current Compliance</div>
              <div className={`text-2xl font-bold ${
                slaSummary.currentCompliance >= slaSummary.slaTarget ? 'text-green-600' : 'text-red-600'
              }`}>
                {slaSummary.currentCompliance}%
              </div>
              <div className="text-xs text-(--text-secondary) mt-1">
                {slaSummary.currentCompliance >= slaSummary.slaTarget ? 'Compliant' : 'Non-compliant'}
              </div>
            </div>
            <div>
              <div className="text-xs text-(--text-secondary) mb-2">Error Budget Remaining</div>
              <div className={`text-2xl font-bold ${
                slaSummary.errorBudgetRemaining > 50 ? 'text-green-600' : 
                slaSummary.errorBudgetRemaining > 20 ? 'text-yellow-600' : 
                'text-red-600'
              }`}>
                {slaSummary.errorBudgetRemaining}%
              </div>
            </div>
            <div>
              <div className="text-xs text-(--text-secondary) mb-2">Status</div>
              <div className={`text-2xl font-bold ${
                slaSummary.activeBreach ? 'text-red-600' : 'text-green-600'
              }`}>
                {slaSummary.activeBreach ? 'BREACH' : 'OK'}
              </div>
            </div>
          </div>

          {slaSummary.activeBreach && slaSummary.breachDetails && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded">
              <div className="text-sm font-semibold text-red-900 mb-2">
                Active Breach Details
              </div>
              <div className="text-xs text-red-700 space-y-1">
                <div>Started: {slaSummary.breachDetails.startTime.toLocaleString()}</div>
                <div>Duration: {slaSummary.breachDetails.duration} minutes</div>
                <div>Affected Endpoints: {slaSummary.breachDetails.affectedEndpoints.join(', ')}</div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ==================== SECTION 2: MONITORING (SECOND MOST IMPORTANT) ==================== */}
      <section className="space-y-6">
        <div className="border-b-2 border-blue-600 pb-2">
          <h2 className="text-2xl font-bold">2. Monitoring - Debug & Prioritization</h2>
          <p className="text-sm text-(--text-secondary) mt-1">
            Answer: "What is broken and what should I fix first?"
          </p>
        </div>

        {/* Real-Time Hotspot Table */}
        <div className="bg-white border border-(--border-color) rounded-lg">
          <div className="p-4 border-b border-(--border-color) flex items-center justify-between">
            <h3 className="text-lg font-semibold">Real-Time Hotspot Table</h3>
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
                  <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">API Endpoint</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">P95 Latency</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">Error Rate %</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">Traffic Impact</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">Trend</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">Baseline Dev</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--border-color)">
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
                      <div className="text-xs text-(--text-secondary)">{hotspot.endpoint}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(hotspot.healthStatus)}`}>
                        {hotspot.healthStatus.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm font-semibold">{hotspot.p95Latency}ms</div>
                      <div className="text-xs text-(--text-secondary)">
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
                      <div className="text-xs text-(--text-secondary)">Request-weighted</div>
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
          <p className="text-xs text-(--text-secondary)">
            Averages can hide problems. P95 and P99 show the experience of your worst-case users. 
            A P95 of 200ms means 5% of requests take longer than 200ms, even if the average is 50ms.
          </p>
        </div>

        {/* Error Intelligence */}
        <div className="bg-white border border-(--border-color) rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Error Intelligence</h3>
          <div className="space-y-3">
            {errorGroups.map((group, idx) => (
              <div key={idx} className="border border-(--border-color) rounded p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="font-semibold text-sm">{group.exceptionType}</div>
                    <div className="text-xs text-(--text-secondary) mt-1">{group.message}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-red-600">{group.contributionPercent}%</div>
                    <div className="text-xs text-(--text-secondary)">{group.count} occurrences</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs text-(--text-secondary) mt-2">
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
          <div className="bg-white border border-(--border-color) rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">
              Dependency Contribution - {selectedDependency.endpoint}
            </h3>
            <div className="grid grid-cols-5 gap-4">
              <div>
                <div className="text-xs text-(--text-secondary) mb-1">App Processing</div>
                <div className="text-lg font-semibold">{selectedDependency.appProcessingTime}ms</div>
                <div className="text-xs text-(--text-secondary)">
                  {Math.round((selectedDependency.appProcessingTime / selectedDependency.totalTime) * 100)}%
                </div>
              </div>
              <div>
                <div className="text-xs text-(--text-secondary) mb-1">Database</div>
                <div className="text-lg font-semibold">{selectedDependency.databaseTime}ms</div>
                <div className="text-xs text-(--text-secondary)">
                  {Math.round((selectedDependency.databaseTime / selectedDependency.totalTime) * 100)}%
                </div>
              </div>
              <div>
                <div className="text-xs text-(--text-secondary) mb-1">External Services</div>
                <div className="text-lg font-semibold">{selectedDependency.externalServiceTime}ms</div>
                <div className="text-xs text-(--text-secondary)">
                  {Math.round((selectedDependency.externalServiceTime / selectedDependency.totalTime) * 100)}%
                </div>
              </div>
              <div>
                <div className="text-xs text-(--text-secondary) mb-1">Queue / Wait</div>
                <div className="text-lg font-semibold">{selectedDependency.queueWaitTime}ms</div>
                <div className="text-xs text-(--text-secondary)">
                  {Math.round((selectedDependency.queueWaitTime / selectedDependency.totalTime) * 100)}%
                </div>
              </div>
              <div>
                <div className="text-xs text-(--text-secondary) mb-1">Total</div>
                <div className="text-lg font-semibold">{selectedDependency.totalTime}ms</div>
              </div>
            </div>
          </div>
        )}

        {/* Minimal Charts */}
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white border border-(--border-color) rounded-lg p-4">
            <h3 className="text-sm font-semibold mb-3">P95 Latency Over Time</h3>
            <LineChart
              data={generateLatencyData(100)}
              height={200}
              color="#3b82f6"
              title="P95 Latency"
              yAxisLabel="ms"
            />
          </div>
          <div className="bg-white border border-(--border-color) rounded-lg p-4">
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
      </section>

      {/* ==================== SECTION 2.5: REAL-TIME ANALYTICS (RTA) ==================== */}
      <section className="space-y-6">
        <div className="border-b-2 border-blue-600 pb-2">
          <h2 className="text-2xl font-bold">Real-Time Analytics (RTA)</h2>
          <p className="text-sm text-(--text-secondary) mt-1">
            Streaming request ingestion, rolling percentile computation, live anomaly detection, and live impact calculation
          </p>
        </div>

        {/* RTA Overview */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">What is RTA?</h3>
          <div className="space-y-3 text-sm text-(--text-secondary)">
            <p>
              <strong className="text-(--foreground)">Real-Time Analytics (RTA)</strong> processes API requests in real-time streams, 
              not batches. This enables near-instantaneous detection of issues and anomalies.
            </p>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <div className="font-semibold text-(--foreground) mb-2">Key Features:</div>
                <ul className="list-disc list-inside space-y-1 text-xs">
                  <li>Streaming request ingestion (no batching delays)</li>
                  <li>Rolling percentile computation (P50, P95, P99)</li>
                  <li>Live anomaly detection (baseline-aware)</li>
                  <li>Live impact calculation (% affected requests)</li>
                  <li>Time-of-day and day-of-week aware baselines</li>
                </ul>
              </div>
              <div>
                <div className="font-semibold text-(--foreground) mb-2">Processing Windows:</div>
                <ul className="list-disc list-inside space-y-1 text-xs">
                  <li><strong>1-minute window:</strong> Real-time metrics</li>
                  <li><strong>5-minute window:</strong> Short-term trends</li>
                  <li><strong>1-hour window:</strong> Medium-term patterns</li>
                  <li><strong>24-hour window:</strong> Daily baselines</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Streaming Metrics */}
        <div className="bg-white border border-(--border-color) rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Streaming Metrics (Last Minute)</h3>
          <div className="grid grid-cols-4 gap-6">
            <div>
              <div className="text-xs text-(--text-secondary) mb-2">Requests Processed</div>
              <div className="text-3xl font-bold">{streamingMetrics.requestsProcessed.toLocaleString()}</div>
              <div className="text-xs text-green-600 mt-1">↑ Streaming</div>
            </div>
            <div>
              <div className="text-xs text-(--text-secondary) mb-2">Anomalies Detected</div>
              <div className={`text-3xl font-bold ${
                streamingMetrics.anomaliesDetected > 3 ? 'text-red-600' : 
                streamingMetrics.anomaliesDetected > 0 ? 'text-yellow-600' : 
                'text-green-600'
              }`}>
                {streamingMetrics.anomaliesDetected}
              </div>
              <div className="text-xs text-(--text-secondary) mt-1">Baseline deviations</div>
            </div>
            <div>
              <div className="text-xs text-(--text-secondary) mb-2">Baseline Updates</div>
              <div className="text-3xl font-bold text-blue-600">{streamingMetrics.baselineUpdates}</div>
              <div className="text-xs text-(--text-secondary) mt-1">Learning patterns</div>
            </div>
            <div>
              <div className="text-xs text-(--text-secondary) mb-2">Last Update</div>
              <div className="text-lg font-semibold">{streamingMetrics.lastUpdate.toLocaleTimeString()}</div>
              <div className="text-xs text-(--text-secondary) mt-1">Real-time sync</div>
            </div>
          </div>
        </div>

        {/* Anomaly Detection Status */}
        <div className="bg-white border border-(--border-color) rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Anomaly Detection Status</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded">
              <div>
                <div className="font-semibold text-sm">Baseline Learning: Active</div>
                <div className="text-xs text-(--text-secondary) mt-1">
                  Learning normal patterns for time-of-day and day-of-week variations
                </div>
              </div>
              <div className="text-green-600 font-semibold">✓ Healthy</div>
            </div>
            <div className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded">
              <div>
                <div className="font-semibold text-sm">Latency Anomaly: Detected</div>
                <div className="text-xs text-(--text-secondary) mt-1">
                  /api/v1/users showing +15% deviation from baseline (P95: 185ms vs baseline: 160ms)
                </div>
              </div>
              <div className="text-yellow-600 font-semibold">⚠ Warning</div>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded">
              <div>
                <div className="font-semibold text-sm">Error Rate Spike: Detected</div>
                <div className="text-xs text-(--text-secondary) mt-1">
                  /api/v1/orders showing +8.2% error rate (current: 2.8% vs baseline: 0.3%)
                </div>
              </div>
              <div className="text-red-600 font-semibold">✗ Critical</div>
            </div>
          </div>
        </div>

        {/* RTA Logs Preview */}
        <div className="bg-white border border-(--border-color) rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">API Logs Preview (Real-Time Stream)</h3>
              <p className="text-xs text-(--text-secondary) mt-1">
                Last 8 log entries from API services - filtered by API-related components
              </p>
            </div>
            <button
              onClick={handleViewLogs}
              className="px-4 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              View Full Logs →
            </button>
          </div>
          
          <div className="space-y-2 font-mono text-xs">
            {rtaLogs.map((log, idx) => (
              <div key={idx} className="flex items-start gap-4 p-3 rounded hover:bg-gray-50 border border-(--border-color)">
                <div className="text-xs text-(--text-secondary) min-w-[140px]">
                  {log.timestamp.toLocaleTimeString()}
                </div>
                <div className={`font-semibold min-w-[60px] ${getLogLevelColor(log.level)}`}>
                  {log.level}
                </div>
                <div className="text-(--text-secondary) min-w-[120px]">
                  {log.component}
                </div>
                <div className="flex-1 text-(--foreground)">
                  {log.message}
                </div>
                {log.host && (
                  <div className="text-xs text-(--text-secondary) min-w-[100px]">
                    {log.host}
                  </div>
                )}
              </div>
            ))}
          </div>
          
          <div className="mt-4 text-xs text-(--text-secondary) text-center">
            Showing {rtaLogs.length} of {streamingMetrics.requestsProcessed.toLocaleString()} processed requests
            <span className="ml-2 text-green-600">● Live</span>
          </div>
        </div>

        {/* RTA Technical Details */}
        <div className="bg-gray-50 border border-(--border-color) rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">RTA Technical Details</h3>
          <div className="grid grid-cols-2 gap-6 text-sm">
            <div>
              <div className="font-semibold mb-2">Streaming Architecture:</div>
              <ul className="list-disc list-inside space-y-1 text-xs text-(--text-secondary)">
                <li>Kafka/Event Streams for request ingestion</li>
                <li>Flink/Spark Streaming for real-time processing</li>
                <li>Redis for rolling window aggregations</li>
                <li>InfluxDB/TimescaleDB for time-series storage</li>
              </ul>
            </div>
            <div>
              <div className="font-semibold mb-2">Baseline Learning:</div>
              <ul className="list-disc list-inside space-y-1 text-xs text-(--text-secondary)">
                <li>Minimum 7 days of data for baseline</li>
                <li>Hour-of-day patterns (24-hour cycle)</li>
                <li>Day-of-week patterns (7-day cycle)</li>
                <li>Exponential moving average for adaptation</li>
              </ul>
            </div>
            <div>
              <div className="font-semibold mb-2">Anomaly Detection:</div>
              <ul className="list-disc list-inside space-y-1 text-xs text-(--text-secondary)">
                <li>Statistical deviation: ±20% from baseline</li>
                <li>Z-score analysis for outliers</li>
                <li>Traffic-weighted anomaly scoring</li>
                <li>Multi-metric correlation (latency + errors)</li>
              </ul>
            </div>
            <div>
              <div className="font-semibold mb-2">Performance:</div>
              <ul className="list-disc list-inside space-y-1 text-xs text-(--text-secondary)">
                <li>Sub-second latency for metrics</li>
                <li>Handles millions of requests/minute</li>
                <li>99.9% uptime SLA for RTA pipeline</li>
                <li>Auto-scaling based on traffic volume</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 3: API LIST (THIRD - INVENTORY) ==================== */}
      <section className="space-y-6">
        <div className="border-b-2 border-blue-600 pb-2">
          <h2 className="text-2xl font-bold">3. API List - Inventory & Governance</h2>
          <p className="text-sm text-(--text-secondary) mt-1">
            Answer: "What APIs do we have and who owns them?"
          </p>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded text-sm ${
              filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200'
            }`}
          >
            All APIs
          </button>
          <button
            onClick={() => setFilter('no_sla')}
            className={`px-4 py-2 rounded text-sm ${
              filter === 'no_sla' ? 'bg-blue-600 text-white' : 'bg-gray-200'
            }`}
          >
            Without SLA
          </button>
          <button
            onClick={() => setFilter('new')}
            className={`px-4 py-2 rounded text-sm ${
              filter === 'new' ? 'bg-blue-600 text-white' : 'bg-gray-200'
            }`}
          >
            Newly Discovered
          </button>
          <button
            onClick={() => setFilter('unused')}
            className={`px-4 py-2 rounded text-sm ${
              filter === 'unused' ? 'bg-blue-600 text-white' : 'bg-gray-200'
            }`}
          >
            Unused
          </button>
        </div>

        {/* API Inventory Table */}
        <div className="bg-white border border-(--border-color) rounded-lg">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">API Name</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">Service</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">Owner</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">Runtime</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">Last Seen</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">Traffic (24h)</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">SLA Defined</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">Health</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--border-color)">
                {filteredInventory.map((item, idx) => (
                  <tr
                    key={idx}
                    className={`hover:bg-gray-50 ${
                      item.isNewlyDiscovered ? 'bg-blue-50' : ''
                    } ${item.isUnused ? 'bg-gray-50 opacity-60' : ''}`}
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-sm">{item.name}</div>
                      <div className="font-mono text-xs text-(--text-secondary)">{item.endpoint}</div>
                      {item.isNewlyDiscovered && (
                        <span className="inline-block mt-1 px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-xs">
                          NEW
                        </span>
                      )}
                      {item.isUnused && (
                        <span className="inline-block mt-1 px-2 py-0.5 bg-gray-200 text-gray-700 rounded text-xs">
                          UNUSED
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">{item.service}</td>
                    <td className="px-4 py-3 text-sm">{item.owner}</td>
                    <td className="px-4 py-3 text-sm font-mono text-xs">{item.runtime}</td>
                    <td className="px-4 py-3 text-sm text-(--text-secondary)">
                      {item.lastSeen.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold">
                      {item.trafficLast24h.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      {item.slaDefined ? (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                          Yes
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium">
                          No
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(item.currentHealth)}`}>
                        {item.currentHealth.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white border border-(--border-color) rounded-lg p-4">
            <div className="text-xs text-(--text-secondary) mb-1">Total APIs</div>
            <div className="text-2xl font-bold">{inventory.length}</div>
          </div>
          <div className="bg-white border border-(--border-color) rounded-lg p-4">
            <div className="text-xs text-(--text-secondary) mb-1">Without SLA</div>
            <div className="text-2xl font-bold text-red-600">
              {inventory.filter(i => !i.slaDefined).length}
            </div>
          </div>
          <div className="bg-white border border-(--border-color) rounded-lg p-4">
            <div className="text-xs text-(--text-secondary) mb-1">Newly Discovered</div>
            <div className="text-2xl font-bold text-blue-600">
              {inventory.filter(i => i.isNewlyDiscovered).length}
            </div>
          </div>
          <div className="bg-white border border-(--border-color) rounded-lg p-4">
            <div className="text-xs text-(--text-secondary) mb-1">Unused</div>
            <div className="text-2xl font-bold text-gray-600">
              {inventory.filter(i => i.isUnused).length}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 4: PROBLEM-CENTRIC INCIDENT VIEW ==================== */}
      <section className="space-y-6">
        <div className="border-b-2 border-blue-600 pb-2">
          <h2 className="text-2xl font-bold">4. Problem-Centric Incident View</h2>
          <p className="text-sm text-(--text-secondary) mt-1">
            Dynatrace-style problem grouping: Multiple signals grouped into ONE actionable problem
          </p>
        </div>
        <ProblemCentricView />
      </section>

      {/* ==================== SECTION 5: BUSINESS IMPACT & CRITICALITY ==================== */}
      <section className="space-y-6">
        <div className="border-b-2 border-blue-600 pb-2">
          <h2 className="text-2xl font-bold">5. Business Impact & Criticality Mapping</h2>
          <p className="text-sm text-(--text-secondary) mt-1">
            Map APIs to business flows and prioritize by revenue/user impact, not just traffic
          </p>
        </div>
        <BusinessImpactView />
      </section>

      {/* ==================== SECTION 6: CLIENT / CONSUMER ANALYSIS ==================== */}
      <section className="space-y-6">
        <div className="border-b-2 border-blue-600 pb-2">
          <h2 className="text-2xl font-bold">6. Client / Consumer-Level Analysis</h2>
          <p className="text-sm text-(--text-secondary) mt-1">
            Identify client-specific issues and noisy neighbors causing disproportionate impact
          </p>
        </div>
        <ClientAnalysisView />
      </section>

      {/* ==================== SECTION 7: ZONE / REGION IMPACT ==================== */}
      <section className="space-y-6">
        <div className="border-b-2 border-blue-600 pb-2">
          <h2 className="text-2xl font-bold">7. Zone / Region Impact Analysis</h2>
          <p className="text-sm text-(--text-secondary) mt-1">
            Zone-aware impact visibility and blast radius detection (single-AZ vs multi-AZ issues)
          </p>
        </div>
        <ZoneImpactView />
      </section>

      {/* ==================== SECTION 8: CHANGE INTELLIGENCE ==================== */}
      <section className="space-y-6">
        <div className="border-b-2 border-blue-600 pb-2">
          <h2 className="text-2xl font-bold">8. Change Intelligence</h2>
          <p className="text-sm text-(--text-secondary) mt-1">
            Correlate deployments, config changes, and infrastructure changes with anomalies
          </p>
        </div>
        <ChangeIntelligenceView />
      </section>

      {/* ==================== SECTION 9: UNIFIED INCIDENT TIMELINE ==================== */}
      <section className="space-y-6">
        <div className="border-b-2 border-blue-600 pb-2">
          <h2 className="text-2xl font-bold">9. Unified Incident Timeline</h2>
          <p className="text-sm text-(--text-secondary) mt-1">
            Single chronological timeline showing deployments, metric deviations, errors, SLA breaches, alerts, and resolution
          </p>
        </div>
        <IncidentTimelineView />
      </section>

      {/* ==================== SECTION 10: ALERT DEDUPLICATION ==================== */}
      <section className="space-y-6">
        <div className="border-b-2 border-blue-600 pb-2">
          <h2 className="text-2xl font-bold">10. Alert Deduplication & Noise Reduction</h2>
          <p className="text-sm text-(--text-secondary) mt-1">
            Group alerts into problems: One problem, not 10 alerts. Identify root-cause vs symptom alerts
          </p>
        </div>
        <AlertDeduplicationView />
      </section>

      {/* ==================== SECTION 11: API CONTRACT & SCHEMA ==================== */}
      <section className="space-y-6">
        <div className="border-b-2 border-blue-600 pb-2">
          <h2 className="text-2xl font-bold">11. API Contract & Schema Awareness</h2>
          <p className="text-sm text-(--text-secondary) mt-1">
            Detect payload size changes, response schema changes, and backward compatibility risks
          </p>
        </div>
        <APIContractView />
      </section>

      {/* ==================== SECTION 12: API SECURITY SIGNALS ==================== */}
      <section className="space-y-6">
        <div className="border-b-2 border-blue-600 pb-2">
          <h2 className="text-2xl font-bold">12. API Security Signals</h2>
          <p className="text-sm text-(--text-secondary) mt-1">
            Observability-driven security: Authentication anomalies, abnormal patterns, payload anomalies, suspicious clients
          </p>
        </div>
        <SecuritySignalsView />
      </section>

      {/* ==================== SECTION 13: GUIDED INVESTIGATION WORKFLOW ==================== */}
      <section className="space-y-6">
        <div className="border-b-2 border-blue-600 pb-2">
          <h2 className="text-2xl font-bold">13. Guided Investigation Workflow</h2>
          <p className="text-sm text-(--text-secondary) mt-1">
            Step-by-step workflow to guide engineers: Health Score → Hotspot → Trace / RCA → Logs → Changes → Action
          </p>
        </div>
        <GuidedWorkflowView />
      </section>

      {/* ==================== SECTION 14: AUTO-REMEDIATION (FUTURE SCOPE) ==================== */}
      <section className="space-y-6">
        <div className="border-b-2 border-blue-600 pb-2">
          <h2 className="text-2xl font-bold">14. Auto-Remediation (Future Scope)</h2>
          <p className="text-sm text-(--text-secondary) mt-1">
            Planned future enhancements: Autoscaling, feature flag rollback, traffic throttling, kill-switch integration
          </p>
        </div>
        <AutoRemediationView />
      </section>
    </div>
  );
}
