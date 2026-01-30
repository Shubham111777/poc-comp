'use client';

import { ClientAnalysis, APIClient, ClientIssue } from '@/types/apiObservability';

// Mock data generator
const generateClientAnalysis = (): ClientAnalysis[] => {
  const now = new Date();
  return [
    {
      endpoint: '/api/v1/checkout',
      totalClients: 45,
      topClients: [
        {
          clientId: 'web-app-prod',
          clientName: 'Web Application (Production)',
          clientType: 'web_app',
          requestsPerMinute: 3200,
          errorRatePercent: 0.2,
          p95Latency: 95,
          contributionToErrors: 5.2,
          contributionToLatency: 8.1,
          isNoisyNeighbor: false,
          firstSeen: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
          lastSeen: now,
        },
        {
          clientId: 'mobile-ios-v2.1',
          clientName: 'iOS Mobile App v2.1',
          clientType: 'mobile_app',
          requestsPerMinute: 1800,
          errorRatePercent: 8.5,
          p95Latency: 450,
          contributionToErrors: 45.2,
          contributionToLatency: 32.1,
          isNoisyNeighbor: true,
          firstSeen: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
          lastSeen: now,
        },
        {
          clientId: 'partner-api-key-xyz',
          clientName: 'Partner Integration XYZ',
          clientType: 'partner',
          apiKey: 'pk_live_xyz123',
          requestsPerMinute: 500,
          errorRatePercent: 12.3,
          p95Latency: 680,
          contributionToErrors: 18.5,
          contributionToLatency: 15.2,
          isNoisyNeighbor: true,
          firstSeen: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
          lastSeen: now,
        },
      ],
      noisyNeighbors: [
        {
          clientId: 'mobile-ios-v2.1',
          clientName: 'iOS Mobile App v2.1',
          clientType: 'mobile_app',
          requestsPerMinute: 1800,
          errorRatePercent: 8.5,
          p95Latency: 450,
          contributionToErrors: 45.2,
          contributionToLatency: 32.1,
          isNoisyNeighbor: true,
          firstSeen: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
          lastSeen: now,
        },
        {
          clientId: 'partner-api-key-xyz',
          clientName: 'Partner Integration XYZ',
          clientType: 'partner',
          apiKey: 'pk_live_xyz123',
          requestsPerMinute: 500,
          errorRatePercent: 12.3,
          p95Latency: 680,
          contributionToErrors: 18.5,
          contributionToLatency: 15.2,
          isNoisyNeighbor: true,
          firstSeen: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
          lastSeen: now,
        },
      ],
      clientSpecificIssues: [
        {
          clientId: 'mobile-ios-v2.1',
          issueType: 'high_error_rate',
          description: 'iOS app v2.1 sending malformed requests causing 8.5% error rate',
          impact: 153,
          firstSeen: new Date(now.getTime() - 2 * 60 * 60 * 1000),
        },
        {
          clientId: 'partner-api-key-xyz',
          issueType: 'high_latency',
          description: 'Partner API making synchronous calls causing 680ms P95 latency',
          impact: 62,
          firstSeen: new Date(now.getTime() - 4 * 60 * 60 * 1000),
        },
      ],
    },
  ];
};

export default function ClientAnalysisView() {
  const analyses = generateClientAnalysis();

  const getClientTypeColor = (type: string) => {
    switch (type) {
      case 'web_app':
        return 'bg-blue-100 text-blue-800';
      case 'mobile_app':
        return 'bg-purple-100 text-purple-800';
      case 'api_key':
        return 'bg-green-100 text-green-800';
      case 'partner':
        return 'bg-orange-100 text-orange-800';
      case 'internal':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getIssueTypeColor = (type: string) => {
    switch (type) {
      case 'high_error_rate':
        return 'bg-red-100 text-red-800';
      case 'high_latency':
        return 'bg-yellow-100 text-yellow-800';
      case 'abnormal_pattern':
        return 'bg-orange-100 text-orange-800';
      case 'quota_exceeded':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-blue-900 mb-2">Why Client-Level Analysis Matters</h3>
        <div className="text-xs text-blue-800 space-y-1">
          <p><strong>Issue Isolation:</strong> Problems are often client-specific, not global. One client may have 45% error rate while others have 0.2%.</p>
          <p><strong>Noisy Neighbor Detection:</strong> Identify clients causing disproportionate load or errors.</p>
          <p><strong>Client-Specific Fixes:</strong> Fix issues at the client level (e.g., update mobile app) rather than changing server code.</p>
        </div>
      </div>

      {analyses.map((analysis, idx) => (
        <div key={idx} className="bg-white border border-(--border-color) rounded-lg">
          <div className="p-4 border-b border-(--border-color)">
            <h3 className="text-lg font-semibold">Client Analysis: {analysis.endpoint}</h3>
            <p className="text-xs text-(--text-secondary) mt-1">
              {analysis.totalClients} total clients | {analysis.noisyNeighbors.length} noisy neighbors detected
            </p>
          </div>

          <div className="p-6 space-y-6">
            {/* Noisy Neighbors */}
            {analysis.noisyNeighbors.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold mb-3 text-red-600">⚠️ Noisy Neighbors</h4>
                <div className="space-y-3">
                  {analysis.noisyNeighbors.map((client, cIdx) => (
                    <div key={cIdx} className="border border-red-200 bg-red-50 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold">{client.clientName}</span>
                            <span className={`px-2 py-0.5 rounded text-xs ${getClientTypeColor(client.clientType)}`}>
                              {client.clientType.replace('_', ' ')}
                            </span>
                            {client.apiKey && (
                              <span className="text-xs text-(--text-secondary) font-mono">
                                {client.apiKey.substring(0, 12)}...
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-(--text-secondary)">Client ID: {client.clientId}</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-4 gap-4">
                        <div>
                          <div className="text-xs text-(--text-secondary) mb-1">Error Rate</div>
                          <div className="text-lg font-semibold text-red-600">{client.errorRatePercent}%</div>
                        </div>
                        <div>
                          <div className="text-xs text-(--text-secondary) mb-1">P95 Latency</div>
                          <div className="text-lg font-semibold text-yellow-600">{client.p95Latency}ms</div>
                        </div>
                        <div>
                          <div className="text-xs text-(--text-secondary) mb-1">Error Contribution</div>
                          <div className="text-lg font-semibold">{client.contributionToErrors}%</div>
                        </div>
                        <div>
                          <div className="text-xs text-(--text-secondary) mb-1">Latency Contribution</div>
                          <div className="text-lg font-semibold">{client.contributionToLatency}%</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Top Clients Table */}
            <div>
              <h4 className="text-sm font-semibold mb-3">Top Clients (by Traffic)</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-(--text-secondary)">Client</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-(--text-secondary)">Type</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-(--text-secondary)">RPM</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-(--text-secondary)">Error %</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-(--text-secondary)">P95 Latency</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-(--text-secondary)">Error Contrib.</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-(--text-secondary)">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-(--border-color)">
                    {analysis.topClients.map((client, cIdx) => (
                      <tr key={cIdx} className="hover:bg-gray-50">
                        <td className="px-3 py-2">
                          <div className="font-medium text-xs">{client.clientName}</div>
                          <div className="text-xs text-(--text-secondary) font-mono">{client.clientId}</div>
                        </td>
                        <td className="px-3 py-2">
                          <span className={`px-2 py-0.5 rounded text-xs ${getClientTypeColor(client.clientType)}`}>
                            {client.clientType.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-3 py-2">{client.requestsPerMinute.toLocaleString()}</td>
                        <td className={`px-3 py-2 font-semibold ${
                          client.errorRatePercent > 5 ? 'text-red-600' :
                          client.errorRatePercent > 1 ? 'text-yellow-600' :
                          'text-green-600'
                        }`}>
                          {client.errorRatePercent}%
                        </td>
                        <td className={`px-3 py-2 font-semibold ${
                          client.p95Latency > 200 ? 'text-red-600' :
                          client.p95Latency > 100 ? 'text-yellow-600' :
                          'text-green-600'
                        }`}>
                          {client.p95Latency}ms
                        </td>
                        <td className="px-3 py-2">{client.contributionToErrors}%</td>
                        <td className="px-3 py-2">
                          {client.isNoisyNeighbor ? (
                            <span className="px-2 py-0.5 bg-red-100 text-red-800 rounded text-xs">⚠️ Noisy</span>
                          ) : (
                            <span className="px-2 py-0.5 bg-green-100 text-green-800 rounded text-xs">✓ Normal</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Client-Specific Issues */}
            {analysis.clientSpecificIssues.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold mb-3">Client-Specific Issues</h4>
                <div className="space-y-2">
                  {analysis.clientSpecificIssues.map((issue, iIdx) => (
                    <div key={iIdx} className="border border-(--border-color) rounded-lg p-3">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-sm">{issue.clientId}</span>
                            <span className={`px-2 py-0.5 rounded text-xs ${getIssueTypeColor(issue.issueType)}`}>
                              {issue.issueType.replace('_', ' ')}
                            </span>
                          </div>
                          <div className="text-xs text-(--text-secondary)">{issue.description}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-(--text-secondary) mt-2">
                        <span>Impact: {issue.impact} requests</span>
                        <span>First seen: {issue.firstSeen.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
