'use client';

import { APIContractAnalysis, SchemaChange } from '@/types/apiObservability';

// Mock data generator
const generateContractAnalysis = (): APIContractAnalysis[] => {
  const now = new Date();
  return [
    {
      endpoint: '/api/v1/users',
      contract: {
        endpoint: '/api/v1/users',
        httpMethod: 'GET',
        requestSchema: {
          type: 'object',
          properties: {
            page: { type: 'integer' },
            limit: { type: 'integer' },
          },
        },
        responseSchema: {
          type: 'object',
          properties: {
            users: { type: 'array' },
            total: { type: 'integer' },
          },
        },
        lastSchemaChange: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
        schemaVersion: 'v1.2.0',
      },
      recentChanges: [
        {
          endpoint: '/api/v1/users',
          changeType: 'response_schema',
          timestamp: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
          before: { users: 'array', total: 'integer' },
          after: { users: 'array', total: 'integer', metadata: 'object' },
          breaking: false,
          impact: 'low',
        },
      ],
      payloadSizeTrend: Array.from({ length: 24 }, (_, i) => ({
        timestamp: new Date(now.getTime() - (23 - i) * 60 * 60 * 1000),
        avgSize: 1200 + Math.random() * 200,
        p95Size: 1800 + Math.random() * 300,
        p99Size: 2500 + Math.random() * 500,
      })),
      responseSizeAnomaly: {
        detected: false,
        deviation: 0,
        timestamp: now,
      },
      backwardCompatibilityRisks: [],
    },
    {
      endpoint: '/api/v1/checkout',
      contract: {
        endpoint: '/api/v1/checkout',
        httpMethod: 'POST',
        requestSchema: {
          type: 'object',
          properties: {
            items: { type: 'array' },
            paymentMethod: { type: 'string' },
          },
        },
        responseSchema: {
          type: 'object',
          properties: {
            orderId: { type: 'string' },
            status: { type: 'string' },
          },
        },
        lastSchemaChange: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
        schemaVersion: 'v2.1.0',
      },
      recentChanges: [
        {
          endpoint: '/api/v1/checkout',
          changeType: 'payload_size',
          timestamp: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
          before: { avgSize: 850 },
          after: { avgSize: 2450 },
          breaking: false,
          impact: 'high',
        },
        {
          endpoint: '/api/v1/checkout',
          changeType: 'response_schema',
          timestamp: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
          before: { orderId: 'string', status: 'string' },
          after: { orderId: 'string', status: 'string', trackingInfo: 'object' },
          breaking: false,
          impact: 'low',
        },
      ],
      payloadSizeTrend: Array.from({ length: 24 }, (_, i) => ({
        timestamp: new Date(now.getTime() - (23 - i) * 60 * 60 * 1000),
        avgSize: i < 22 ? 850 + Math.random() * 100 : 2450 + Math.random() * 200,
        p95Size: i < 22 ? 1200 + Math.random() * 200 : 3200 + Math.random() * 300,
        p99Size: i < 22 ? 1800 + Math.random() * 300 : 4500 + Math.random() * 500,
      })),
      responseSizeAnomaly: {
        detected: true,
        deviation: 188, // 188% increase
        timestamp: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      },
      backwardCompatibilityRisks: [
        {
          endpoint: '/api/v1/checkout',
          changeType: 'payload_size',
          timestamp: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
          before: { avgSize: 850 },
          after: { avgSize: 2450 },
          breaking: false,
          impact: 'high',
        },
      ],
    },
  ];
};

export default function APIContractView() {
  const analyses = generateContractAnalysis();

  const getChangeTypeColor = (type: string) => {
    switch (type) {
      case 'request_schema':
        return 'bg-blue-100 text-blue-800';
      case 'response_schema':
        return 'bg-green-100 text-green-800';
      case 'payload_size':
        return 'bg-yellow-100 text-yellow-800';
      case 'status_code':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high':
        return 'text-red-600';
      case 'medium':
        return 'text-yellow-600';
      case 'low':
        return 'text-green-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-blue-900 mb-2">API Contract & Schema Awareness</h3>
        <div className="text-xs text-blue-800 space-y-1">
          <p><strong>Purpose:</strong> Detect changes in API contracts, payload sizes, and response schemas.</p>
          <p><strong>Key Metrics:</strong> Payload size trends, schema changes, backward compatibility risks.</p>
          <p><strong>Example:</strong> "Response payload size increased 3x after deployment" indicates potential performance issues.</p>
        </div>
      </div>

      {analyses.map((analysis, idx) => (
        <div key={idx} className="bg-white border border-(--border-color) rounded-lg p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold">{analysis.endpoint}</h3>
            <div className="text-xs text-(--text-secondary) mt-1">
              Schema Version: {analysis.contract.schemaVersion} | 
              Last Change: {analysis.contract.lastSchemaChange?.toLocaleString()}
            </div>
          </div>

          {/* Payload Size Anomaly */}
          {analysis.responseSizeAnomaly?.detected && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="text-sm font-semibold text-red-900 mb-2">⚠️ Payload Size Anomaly Detected</div>
              <div className="text-xs text-red-800">
                Response payload size increased by {analysis.responseSizeAnomaly.deviation.toFixed(1)}% 
                at {analysis.responseSizeAnomaly.timestamp.toLocaleString()}
              </div>
            </div>
          )}

          {/* Recent Schema Changes */}
          {analysis.recentChanges.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-semibold mb-3">Recent Schema Changes</h4>
              <div className="space-y-2">
                {analysis.recentChanges.map((change, cIdx) => (
                  <div key={cIdx} className="border border-(--border-color) rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-xs ${getChangeTypeColor(change.changeType)}`}>
                          {change.changeType.replace('_', ' ').toUpperCase()}
                        </span>
                        <span className={`text-xs font-semibold ${getImpactColor(change.impact)}`}>
                          Impact: {change.impact.toUpperCase()}
                        </span>
                        {change.breaking && (
                          <span className="px-2 py-0.5 bg-red-100 text-red-800 rounded text-xs">
                            ⚠️ BREAKING
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-(--text-secondary)">
                        {change.timestamp.toLocaleString()}
                      </div>
                    </div>
                    <div className="text-xs text-(--text-secondary) space-y-1">
                      <div><strong>Before:</strong> {JSON.stringify(change.before)}</div>
                      <div><strong>After:</strong> {JSON.stringify(change.after)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Payload Size Trend */}
          <div className="mb-4">
            <h4 className="text-sm font-semibold mb-3">Payload Size Trend (Last 24h)</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-2 py-1 text-left">Time</th>
                    <th className="px-2 py-1 text-left">Avg Size</th>
                    <th className="px-2 py-1 text-left">P95 Size</th>
                    <th className="px-2 py-1 text-left">P99 Size</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-(--border-color)">
                  {analysis.payloadSizeTrend.slice(-6).map((point, pIdx) => (
                    <tr key={pIdx} className="hover:bg-gray-50">
                      <td className="px-2 py-1">{point.timestamp.toLocaleTimeString()}</td>
                      <td className="px-2 py-1">{Math.round(point.avgSize)} bytes</td>
                      <td className="px-2 py-1">{Math.round(point.p95Size)} bytes</td>
                      <td className="px-2 py-1">{Math.round(point.p99Size)} bytes</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Backward Compatibility Risks */}
          {analysis.backwardCompatibilityRisks.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold mb-3 text-red-600">⚠️ Backward Compatibility Risks</h4>
              <div className="space-y-2">
                {analysis.backwardCompatibilityRisks.map((risk, rIdx) => (
                  <div key={rIdx} className="border border-red-200 bg-red-50 rounded-lg p-3">
                    <div className="text-xs">
                      <div className="font-semibold text-red-900 mb-1">
                        {risk.changeType.replace('_', ' ').toUpperCase()} - {risk.impact.toUpperCase()} IMPACT
                      </div>
                      <div className="text-red-800">
                        Detected: {risk.timestamp.toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
