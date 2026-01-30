'use client';

import { ChangeIntelligence, Change, ChangeType } from '@/types/apiObservability';
import { useRouter } from 'next/navigation';

// Mock data generator
const generateChangeIntelligence = (): ChangeIntelligence => {
  const now = new Date();
  return {
    recentChanges: [
      {
        id: 'chg-001',
        type: 'deployment',
        description: 'Deployment v3.2.1 to order-service',
        timestamp: new Date(now.getTime() - 50 * 60 * 1000),
        service: 'order-service',
        environment: 'PROD',
        zone: 'DC-BANGALORE',
        version: 'v3.2.1',
        author: 'devops-team',
        changeDetails: {
          commit: 'abc123def',
          branch: 'main',
          changes: ['Increased connection pool size', 'Updated dependency versions'],
        },
        correlationScore: 92,
        relatedProblems: ['prob-001'],
        relatedAnomalies: ['anom-001', 'anom-002'],
      },
      {
        id: 'chg-002',
        type: 'config_change',
        description: 'Database connection pool config updated',
        timestamp: new Date(now.getTime() - 48 * 60 * 1000),
        service: 'order-service',
        environment: 'PROD',
        zone: 'DC-BANGALORE',
        author: 'platform-team',
        changeDetails: {
          configKey: 'db.pool.size',
          oldValue: 20,
          newValue: 50,
        },
        correlationScore: 88,
        relatedProblems: ['prob-001'],
        relatedAnomalies: ['anom-001'],
      },
      {
        id: 'chg-003',
        type: 'feature_flag',
        description: 'Feature flag "new_checkout_flow" enabled',
        timestamp: new Date(now.getTime() - 30 * 60 * 1000),
        service: 'checkout-service',
        environment: 'PROD',
        zone: 'ALL',
        author: 'product-team',
        changeDetails: {
          flagName: 'new_checkout_flow',
          enabled: true,
          rolloutPercent: 25,
        },
        correlationScore: 45,
        relatedProblems: [],
        relatedAnomalies: [],
      },
    ],
    changesCorrelatedWithIssues: [
      {
        id: 'chg-001',
        type: 'deployment',
        description: 'Deployment v3.2.1 to order-service',
        timestamp: new Date(now.getTime() - 50 * 60 * 1000),
        service: 'order-service',
        environment: 'PROD',
        zone: 'DC-BANGALORE',
        version: 'v3.2.1',
        author: 'devops-team',
        changeDetails: {},
        correlationScore: 92,
        relatedProblems: ['prob-001'],
        relatedAnomalies: ['anom-001', 'anom-002'],
      },
      {
        id: 'chg-002',
        type: 'config_change',
        description: 'Database connection pool config updated',
        timestamp: new Date(now.getTime() - 48 * 60 * 1000),
        service: 'order-service',
        environment: 'PROD',
        zone: 'DC-BANGALORE',
        author: 'platform-team',
        changeDetails: {},
        correlationScore: 88,
        relatedProblems: ['prob-001'],
        relatedAnomalies: ['anom-001'],
      },
    ],
    deploymentMarkers: [
      {
        id: 'chg-001',
        type: 'deployment',
        description: 'Deployment v3.2.1 to order-service',
        timestamp: new Date(now.getTime() - 50 * 60 * 1000),
        service: 'order-service',
        environment: 'PROD',
        zone: 'DC-BANGALORE',
        version: 'v3.2.1',
        author: 'devops-team',
        changeDetails: {},
        correlationScore: 92,
        relatedProblems: ['prob-001'],
        relatedAnomalies: ['anom-001', 'anom-002'],
      },
    ],
    configChanges: [
      {
        id: 'chg-002',
        type: 'config_change',
        description: 'Database connection pool config updated',
        timestamp: new Date(now.getTime() - 48 * 60 * 1000),
        service: 'order-service',
        environment: 'PROD',
        zone: 'DC-BANGALORE',
        author: 'platform-team',
        changeDetails: {},
        correlationScore: 88,
        relatedProblems: ['prob-001'],
        relatedAnomalies: ['anom-001'],
      },
    ],
    infrastructureChanges: [],
    timeWindow: {
      start: new Date(now.getTime() - 24 * 60 * 60 * 1000),
      end: now,
    },
  };
};

export default function ChangeIntelligenceView() {
  const router = useRouter();
  const intelligence = generateChangeIntelligence();

  const getChangeTypeColor = (type: ChangeType) => {
    switch (type) {
      case 'deployment':
        return 'bg-blue-100 text-blue-800';
      case 'config_change':
        return 'bg-yellow-100 text-yellow-800';
      case 'infrastructure_change':
        return 'bg-purple-100 text-purple-800';
      case 'feature_flag':
        return 'bg-green-100 text-green-800';
      case 'database_migration':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCorrelationColor = (score: number) => {
    if (score >= 80) return 'text-red-600 font-bold';
    if (score >= 60) return 'text-orange-600 font-semibold';
    if (score >= 40) return 'text-yellow-600';
    return 'text-green-600';
  };

  const renderChange = (change: Change, showCorrelation: boolean = true) => (
    <div key={change.id} className="border border-(--border-color) rounded-lg p-4 hover:bg-gray-50">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-2 py-1 rounded text-xs font-medium ${getChangeTypeColor(change.type)}`}>
              {change.type.replace('_', ' ').toUpperCase()}
            </span>
            <span className="text-sm font-semibold">{change.description}</span>
            {showCorrelation && change.correlationScore && (
              <span className={`text-sm ${getCorrelationColor(change.correlationScore)}`}>
                {change.correlationScore}% correlation
              </span>
            )}
          </div>
          <div className="text-xs text-(--text-secondary) space-y-1">
            <div>Service: {change.service} | Zone: {change.zone} | Environment: {change.environment}</div>
            <div>Author: {change.author} | Time: {change.timestamp.toLocaleString()}</div>
            {change.version && <div>Version: {change.version}</div>}
          </div>
        </div>
      </div>

      {Object.keys(change.changeDetails).length > 0 && (
        <div className="mt-3 p-3 bg-gray-50 rounded text-xs">
          <div className="font-semibold mb-1">Change Details:</div>
          <pre className="text-(--text-secondary) whitespace-pre-wrap">
            {JSON.stringify(change.changeDetails, null, 2)}
          </pre>
        </div>
      )}

      {change.relatedProblems && change.relatedProblems.length > 0 && (
        <div className="mt-3 flex items-center gap-2">
          <span className="text-xs font-semibold">Related Problems:</span>
          {change.relatedProblems.map((prob, idx) => (
            <button
              key={idx}
              onClick={() => router.push(`/api-observability?problem=${prob}`)}
              className="px-2 py-0.5 bg-red-100 text-red-800 rounded text-xs hover:bg-red-200"
            >
              {prob}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-blue-900 mb-2">Change Intelligence</h3>
        <div className="text-xs text-blue-800 space-y-1">
          <p><strong>Key Principle:</strong> Most incidents occur after a change. Correlation between changes and anomalies reduces MTTR.</p>
          <p><strong>Change Types Tracked:</strong> Deployments, config changes, infrastructure changes, feature flags, database migrations.</p>
          <p><strong>Correlation Score:</strong> 0-100% indicating how likely a change caused the issue. &gt;80% = high correlation.</p>
        </div>
      </div>

      {/* Changes Correlated with Issues */}
      {intelligence.changesCorrelatedWithIssues.length > 0 && (
        <div className="bg-white border border-(--border-color) rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4 text-red-600">
            ⚠️ Changes Correlated with Issues ({intelligence.changesCorrelatedWithIssues.length})
          </h3>
          <div className="space-y-3">
            {intelligence.changesCorrelatedWithIssues.map(change => renderChange(change, true))}
          </div>
        </div>
      )}

      {/* Recent Deployments */}
      <div className="bg-white border border-(--border-color) rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4">Recent Deployments</h3>
        <div className="space-y-3">
          {intelligence.deploymentMarkers.map(change => renderChange(change, false))}
        </div>
      </div>

      {/* Config Changes */}
      <div className="bg-white border border-(--border-color) rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4">Config Changes</h3>
        <div className="space-y-3">
          {intelligence.configChanges.map(change => renderChange(change, false))}
        </div>
      </div>

      {/* All Recent Changes */}
      <div className="bg-white border border-(--border-color) rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4">All Recent Changes (Last 24h)</h3>
        <div className="space-y-3">
          {intelligence.recentChanges.map(change => renderChange(change, true))}
        </div>
      </div>
    </div>
  );
}
