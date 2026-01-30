'use client';

import { APISecurityAnalysis, SecuritySignal, SecuritySignalType } from '@/types/apiObservability';

// Mock data generator
const generateSecurityAnalysis = (): APISecurityAnalysis[] => {
  const now = new Date();
  return [
    {
      endpoint: '/api/v1/auth/login',
      recentSignals: [
        {
          id: 'sec-001',
          type: 'auth_anomaly',
          severity: 'high',
          timestamp: new Date(now.getTime() - 15 * 60 * 1000),
          endpoint: '/api/v1/auth/login',
          clientId: 'unknown-client',
          description: 'Unusual authentication pattern: 500 failed login attempts in 5 minutes from single IP',
          indicators: ['High failure rate', 'Single IP', 'Rapid requests'],
          requestCount: 500,
          blocked: true,
          falsePositive: false,
        },
        {
          id: 'sec-002',
          type: 'suspicious_client',
          severity: 'medium',
          timestamp: new Date(now.getTime() - 30 * 60 * 1000),
          endpoint: '/api/v1/auth/login',
          clientId: 'api-key-xyz789',
          description: 'Client making requests with unusual payload patterns',
          indicators: ['Abnormal payload size', 'Unusual headers'],
          requestCount: 45,
          blocked: false,
          falsePositive: false,
        },
      ],
      signalTrend: Array.from({ length: 24 }, (_, i) => ({
        timestamp: new Date(now.getTime() - (23 - i) * 60 * 60 * 1000),
        count: i === 23 ? 2 : Math.floor(Math.random() * 3),
        types: i === 23 ? ['auth_anomaly', 'suspicious_client'] : [],
      })),
      topThreats: [
        {
          id: 'sec-001',
          type: 'auth_anomaly',
          severity: 'high',
          timestamp: new Date(now.getTime() - 15 * 60 * 1000),
          endpoint: '/api/v1/auth/login',
          description: 'Unusual authentication pattern: 500 failed login attempts in 5 minutes from single IP',
          indicators: ['High failure rate', 'Single IP', 'Rapid requests'],
          requestCount: 500,
          blocked: true,
          falsePositive: false,
        },
      ],
      blockedRequests: 500,
      suspiciousClients: ['unknown-client', 'api-key-xyz789'],
    },
    {
      endpoint: '/api/v1/checkout',
      recentSignals: [
        {
          id: 'sec-003',
          type: 'payload_anomaly',
          severity: 'medium',
          timestamp: new Date(now.getTime() - 45 * 60 * 1000),
          endpoint: '/api/v1/checkout',
          clientId: 'web-app-prod',
          description: 'Payload contains potential SQL injection patterns',
          indicators: ['SQL keywords detected', 'Unusual characters'],
          requestCount: 3,
          blocked: true,
          falsePositive: true,
        },
      ],
      signalTrend: Array.from({ length: 24 }, (_, i) => ({
        timestamp: new Date(now.getTime() - (23 - i) * 60 * 60 * 1000),
        count: i === 23 ? 1 : 0,
        types: i === 23 ? ['payload_anomaly'] : [],
      })),
      topThreats: [],
      blockedRequests: 3,
      suspiciousClients: ['web-app-prod'],
    },
  ];
};

export default function SecuritySignalsView() {
  const analyses = generateSecurityAnalysis();

  const getSignalTypeColor = (type: SecuritySignalType) => {
    switch (type) {
      case 'auth_anomaly':
        return 'bg-red-100 text-red-800';
      case 'abnormal_pattern':
        return 'bg-orange-100 text-orange-800';
      case 'payload_anomaly':
        return 'bg-yellow-100 text-yellow-800';
      case 'suspicious_client':
        return 'bg-purple-100 text-purple-800';
      case 'rate_limit_abuse':
        return 'bg-blue-100 text-blue-800';
      case 'injection_attempt':
        return 'bg-red-200 text-red-900';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-600 text-white';
      case 'high':
        return 'bg-orange-600 text-white';
      case 'medium':
        return 'bg-yellow-600 text-white';
      case 'low':
        return 'bg-blue-600 text-white';
      default:
        return 'bg-gray-600 text-white';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-blue-900 mb-2">API Security Signals</h3>
        <div className="text-xs text-blue-800 space-y-1">
          <p><strong>Purpose:</strong> Observability-driven security detection, not a WAF replacement.</p>
          <p><strong>Detection Types:</strong> Authentication anomalies, abnormal patterns, payload anomalies, suspicious clients, rate limit abuse, injection attempts.</p>
          <p><strong>Key Principle:</strong> Detect security issues through observability patterns, not just rule-based blocking.</p>
        </div>
      </div>

      {analyses.map((analysis, idx) => (
        <div key={idx} className="bg-white border border-(--border-color) rounded-lg p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold">{analysis.endpoint}</h3>
            <div className="text-xs text-(--text-secondary) mt-1">
              {analysis.recentSignals.length} recent signals | 
              {analysis.blockedRequests} requests blocked | 
              {analysis.suspiciousClients.length} suspicious clients
            </div>
          </div>

          {/* Top Threats */}
          {analysis.topThreats.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-semibold mb-3 text-red-600">🚨 Top Threats</h4>
              <div className="space-y-3">
                {analysis.topThreats.map((threat) => (
                  <div key={threat.id} className="border border-red-200 bg-red-50 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded text-xs ${getSignalTypeColor(threat.type)}`}>
                          {threat.type.replace('_', ' ').toUpperCase()}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs ${getSeverityColor(threat.severity)}`}>
                          {threat.severity.toUpperCase()}
                        </span>
                        {threat.blocked && (
                          <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                            ✓ BLOCKED
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-(--text-secondary)">
                        {threat.timestamp.toLocaleString()}
                      </div>
                    </div>
                    <div className="text-sm mb-2">{threat.description}</div>
                    <div className="flex flex-wrap gap-1">
                      {threat.indicators.map((indicator, iIdx) => (
                        <span key={iIdx} className="px-2 py-0.5 bg-white border border-red-200 rounded text-xs">
                          {indicator}
                        </span>
                      ))}
                    </div>
                    {threat.clientId && (
                      <div className="mt-2 text-xs text-(--text-secondary)">
                        Client: {threat.clientId}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Signals */}
          <div className="mb-4">
            <h4 className="text-sm font-semibold mb-3">Recent Security Signals</h4>
            <div className="space-y-2">
              {analysis.recentSignals.map((signal) => (
                <div key={signal.id} className="border border-(--border-color) rounded-lg p-3">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-xs ${getSignalTypeColor(signal.type)}`}>
                        {signal.type.replace('_', ' ')}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-xs ${getSeverityColor(signal.severity)}`}>
                        {signal.severity}
                      </span>
                      {signal.blocked && (
                        <span className="px-2 py-0.5 bg-green-100 text-green-800 rounded text-xs">
                          BLOCKED
                        </span>
                      )}
                      {signal.falsePositive && (
                        <span className="px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded text-xs">
                          FALSE POSITIVE
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-(--text-secondary)">
                      {signal.timestamp.toLocaleString()}
                    </div>
                  </div>
                  <div className="text-sm mb-2">{signal.description}</div>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {signal.indicators.map((indicator, iIdx) => (
                      <span key={iIdx} className="px-2 py-0.5 bg-gray-100 rounded text-xs">
                        {indicator}
                      </span>
                    ))}
                  </div>
                  <div className="text-xs text-(--text-secondary)">
                    Requests: {signal.requestCount} | 
                    {signal.clientId && ` Client: ${signal.clientId}`}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Signal Trend */}
          <div>
            <h4 className="text-sm font-semibold mb-3">Signal Trend (Last 24h)</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-2 py-1 text-left">Time</th>
                    <th className="px-2 py-1 text-left">Signal Count</th>
                    <th className="px-2 py-1 text-left">Types</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-(--border-color)">
                  {analysis.signalTrend.slice(-6).map((point, pIdx) => (
                    <tr key={pIdx} className="hover:bg-gray-50">
                      <td className="px-2 py-1">{point.timestamp.toLocaleTimeString()}</td>
                      <td className="px-2 py-1 font-semibold">{point.count}</td>
                      <td className="px-2 py-1">
                        {point.types.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {point.types.map((type, tIdx) => (
                              <span key={tIdx} className={`px-1 py-0.5 rounded text-xs ${getSignalTypeColor(type)}`}>
                                {type.substring(0, 8)}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-(--text-secondary)">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
