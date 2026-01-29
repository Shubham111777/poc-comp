'use client';

import { useState, useEffect } from 'react';
import { GlobalAPIHealthScore, RealTimeImpactSummary, SLASummary } from '@/types/apiObservability';

// Mock data generators - in production, these would come from real-time APIs
const generateHealthScore = (): GlobalAPIHealthScore => {
  const slaBreaches = Math.random() * 2;
  const p95Deviation = Math.random() * 15;
  const errorAnomaly = Math.random() * 5;
  const impacted = Math.random() * 10;
  
  // Calculate score (lower is worse)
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

// Default static values to prevent hydration mismatch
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

export default function OverviewTab() {
  const [healthScore, setHealthScore] = useState<GlobalAPIHealthScore>(defaultHealthScore);
  const [impactSummary, setImpactSummary] = useState<RealTimeImpactSummary>(defaultImpactSummary);
  const [slaSummary, setSlaSummary] = useState<SLASummary>(defaultSLASummary);

  useEffect(() => {
    // Generate initial random data on client side only (after hydration)
    setHealthScore(generateHealthScore());
    setImpactSummary(generateImpactSummary());
    setSlaSummary(generateSLASummary());

    // Update every 5 seconds for real-time feel
    const interval = setInterval(() => {
      setHealthScore(generateHealthScore());
      setImpactSummary(generateImpactSummary());
      setSlaSummary(generateSLASummary());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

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

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold mb-2">API Observability - Overview</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Real-time health and impact assessment. Answer: "Are users impacted right now?"
        </p>
      </div>

      {/* Global API Health Score */}
      <div className={`border-2 rounded-lg p-6 ${getHealthBgColor(healthScore.status)}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold mb-1">Global API Health Score</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Calculated from SLA breaches, latency deviations, error anomalies, and request impact
            </p>
          </div>
          <div className={`text-5xl font-bold ${getHealthColor(healthScore.status)}`}>
            {healthScore.score}
          </div>
        </div>
        
        <div className="grid grid-cols-4 gap-4 mt-4">
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-1">SLA Breaches</div>
            <div className="text-lg font-semibold">{healthScore.factors.slaBreaches}</div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-1">P95 Latency Deviation</div>
            <div className="text-lg font-semibold">{healthScore.factors.p95LatencyDeviation}%</div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-1">Error Rate Anomaly</div>
            <div className="text-lg font-semibold">{healthScore.factors.errorRateAnomaly}%</div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-1">Impacted Requests</div>
            <div className="text-lg font-semibold">{healthScore.factors.impactedRequestsPercent}%</div>
          </div>
        </div>
        
        <div className="mt-4 text-xs text-[var(--text-secondary)]">
          Last updated: {healthScore.lastUpdated.toLocaleTimeString()}
        </div>
      </div>

      {/* Real-Time Impact Summary */}
      <div className="bg-white border border-[var(--border-color)] rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">Real-Time Impact Summary</h2>
        <div className="grid grid-cols-4 gap-6">
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-2">Requests per Minute</div>
            <div className="text-3xl font-bold">{impactSummary.requestsPerMinute.toLocaleString()}</div>
            <div className="text-xs text-green-600 mt-1">↑ 2.3%</div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-2">% Impacted Requests</div>
            <div className={`text-3xl font-bold ${
              impactSummary.impactedRequestsPercent > 5 ? 'text-red-600' : 
              impactSummary.impactedRequestsPercent > 2 ? 'text-yellow-600' : 
              'text-green-600'
            }`}>
              {impactSummary.impactedRequestsPercent}%
            </div>
            <div className="text-xs text-[var(--text-secondary)] mt-1">Request-weighted</div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-2">Error Rate</div>
            <div className={`text-3xl font-bold ${
              impactSummary.errorRatePercent > 1 ? 'text-red-600' : 
              impactSummary.errorRatePercent > 0.5 ? 'text-yellow-600' : 
              'text-green-600'
            }`}>
              {impactSummary.errorRatePercent}%
            </div>
            <div className="text-xs text-[var(--text-secondary)] mt-1">Last minute</div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-2">P95 Latency</div>
            <div className={`text-3xl font-bold ${
              impactSummary.p95Latency > 200 ? 'text-red-600' : 
              impactSummary.p95Latency > 100 ? 'text-yellow-600' : 
              'text-green-600'
            }`}>
              {impactSummary.p95Latency}ms
            </div>
            <div className="text-xs text-[var(--text-secondary)] mt-1">95th percentile</div>
          </div>
        </div>
        <div className="mt-4 text-xs text-[var(--text-secondary)]">
          Updated: {impactSummary.timestamp.toLocaleTimeString()}
        </div>
      </div>

      {/* SLA / SLO Summary */}
      <div className="bg-white border border-[var(--border-color)] rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">SLA / SLO Summary</h2>
          {slaSummary.activeBreach && (
            <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">
              ACTIVE BREACH
            </span>
          )}
        </div>
        
        <div className="grid grid-cols-4 gap-6">
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-2">SLA Target</div>
            <div className="text-2xl font-bold">{slaSummary.slaTarget}%</div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-2">Current Compliance</div>
            <div className={`text-2xl font-bold ${
              slaSummary.currentCompliance >= slaSummary.slaTarget ? 'text-green-600' : 'text-red-600'
            }`}>
              {slaSummary.currentCompliance}%
            </div>
            <div className="text-xs text-[var(--text-secondary)] mt-1">
              {slaSummary.currentCompliance >= slaSummary.slaTarget ? 'Compliant' : 'Non-compliant'}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-2">Error Budget Remaining</div>
            <div className={`text-2xl font-bold ${
              slaSummary.errorBudgetRemaining > 50 ? 'text-green-600' : 
              slaSummary.errorBudgetRemaining > 20 ? 'text-yellow-600' : 
              'text-red-600'
            }`}>
              {slaSummary.errorBudgetRemaining}%
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-secondary)] mb-2">Status</div>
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
    </div>
  );
}
