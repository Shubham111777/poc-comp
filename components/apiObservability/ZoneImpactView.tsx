'use client';

import { ZoneAnalysis, ZoneImpact, Zone } from '@/types/apiObservability';

// Mock data generator
const generateZoneAnalysis = (): ZoneAnalysis => {
  return {
    globalImpact: {
      requestsPerMinute: 47500,
      errorRatePercent: 1.8,
      p95Latency: 125,
    },
    zoneBreakdown: [
      {
        zone: 'DC-MUMBAI',
        requestsPerMinute: 18500,
        errorRatePercent: 0.3,
        p95Latency: 95,
        impactedRequestsPercent: 0.5,
        isIsolated: false,
        blastRadius: {
          affectedEndpoints: [],
          affectedServices: [],
          affectedServers: 0,
        },
      },
      {
        zone: 'DC-BANGALORE',
        requestsPerMinute: 22000,
        errorRatePercent: 3.2,
        p95Latency: 185,
        impactedRequestsPercent: 5.2,
        isIsolated: true,
        blastRadius: {
          affectedEndpoints: ['/api/v1/checkout', '/api/v1/orders'],
          affectedServices: ['order-service'],
          affectedServers: 3,
        },
      },
      {
        zone: 'DR-SITE',
        requestsPerMinute: 7000,
        errorRatePercent: 0.1,
        p95Latency: 88,
        impactedRequestsPercent: 0.2,
        isIsolated: false,
        blastRadius: {
          affectedEndpoints: [],
          affectedServices: [],
          affectedServers: 0,
        },
      },
    ],
    isolatedZones: ['DC-BANGALORE'],
    multiZoneIssues: [],
  };
};

export default function ZoneImpactView() {
  const analysis = generateZoneAnalysis();

  const getZoneColor = (zone: Zone) => {
    switch (zone) {
      case 'DC-MUMBAI':
        return 'bg-blue-100 text-blue-800';
      case 'DC-BANGALORE':
        return 'bg-green-100 text-green-800';
      case 'DR-SITE':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-blue-900 mb-2">Zone-Aware Impact Analysis</h3>
        <div className="text-xs text-blue-800 space-y-1">
          <p><strong>Blast Radius Detection:</strong> Identify if issues are isolated to a single zone or affecting multiple zones.</p>
          <p><strong>Single-AZ Issues:</strong> Problems isolated to one availability zone (e.g., DC-BANGALORE) indicate zone-specific infrastructure issues.</p>
          <p><strong>Multi-AZ Issues:</strong> Problems across zones indicate application-level or shared dependency issues.</p>
        </div>
      </div>

      {/* Global Impact Summary */}
      <div className="bg-white border border-(--border-color) rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4">Global Impact Summary</h3>
        <div className="grid grid-cols-3 gap-6">
          <div>
            <div className="text-xs text-(--text-secondary) mb-1">Total Requests/Min</div>
            <div className="text-2xl font-bold">{analysis.globalImpact.requestsPerMinute.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-xs text-(--text-secondary) mb-1">Global Error Rate</div>
            <div className={`text-2xl font-bold ${
              analysis.globalImpact.errorRatePercent > 2 ? 'text-red-600' :
              analysis.globalImpact.errorRatePercent > 1 ? 'text-yellow-600' :
              'text-green-600'
            }`}>
              {analysis.globalImpact.errorRatePercent}%
            </div>
          </div>
          <div>
            <div className="text-xs text-(--text-secondary) mb-1">Global P95 Latency</div>
            <div className={`text-2xl font-bold ${
              analysis.globalImpact.p95Latency > 200 ? 'text-red-600' :
              analysis.globalImpact.p95Latency > 100 ? 'text-yellow-600' :
              'text-green-600'
            }`}>
              {analysis.globalImpact.p95Latency}ms
            </div>
          </div>
        </div>
      </div>

      {/* Zone Breakdown */}
      <div className="bg-white border border-(--border-color) rounded-lg">
        <div className="p-4 border-b border-(--border-color)">
          <h3 className="text-lg font-semibold">Zone Breakdown</h3>
          <p className="text-xs text-(--text-secondary) mt-1">
            {analysis.isolatedZones.length > 0 && (
              <span className="text-red-600 font-semibold">
                ⚠️ {analysis.isolatedZones.length} zone(s) with isolated issues
              </span>
            )}
            {analysis.multiZoneIssues.length > 0 && (
              <span className="text-orange-600 font-semibold ml-3">
                ⚠️ {analysis.multiZoneIssues.length} multi-zone issue(s)
              </span>
            )}
          </p>
        </div>

        <div className="divide-y divide-(--border-color)">
          {analysis.zoneBreakdown.map((zone, idx) => (
            <div key={idx} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded text-sm font-medium ${getZoneColor(zone.zone)}`}>
                    {zone.zone}
                  </span>
                  {zone.isIsolated && (
                    <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium">
                      ⚠️ Isolated Issue
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-6 mb-4">
                <div>
                  <div className="text-xs text-(--text-secondary) mb-1">Requests/Min</div>
                  <div className="text-lg font-semibold">{zone.requestsPerMinute.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-xs text-(--text-secondary) mb-1">Error Rate</div>
                  <div className={`text-lg font-semibold ${
                    zone.errorRatePercent > 2 ? 'text-red-600' :
                    zone.errorRatePercent > 1 ? 'text-yellow-600' :
                    'text-green-600'
                  }`}>
                    {zone.errorRatePercent}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-(--text-secondary) mb-1">P95 Latency</div>
                  <div className={`text-lg font-semibold ${
                    zone.p95Latency > 200 ? 'text-red-600' :
                    zone.p95Latency > 100 ? 'text-yellow-600' :
                    'text-green-600'
                  }`}>
                    {zone.p95Latency}ms
                  </div>
                </div>
                <div>
                  <div className="text-xs text-(--text-secondary) mb-1">Impacted Requests</div>
                  <div className={`text-lg font-semibold ${
                    zone.impactedRequestsPercent > 5 ? 'text-red-600' :
                    zone.impactedRequestsPercent > 2 ? 'text-yellow-600' :
                    'text-green-600'
                  }`}>
                    {zone.impactedRequestsPercent}%
                  </div>
                </div>
              </div>

              {/* Blast Radius */}
              {zone.isIsolated && zone.blastRadius.affectedEndpoints.length > 0 && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="text-sm font-semibold text-red-900 mb-2">Blast Radius (Isolated to this zone)</div>
                  <div className="space-y-2 text-xs">
                    {zone.blastRadius.affectedEndpoints.length > 0 && (
                      <div>
                        <span className="font-semibold">Affected Endpoints:</span>{' '}
                        {zone.blastRadius.affectedEndpoints.map((ep, eIdx) => (
                          <span key={eIdx} className="ml-2 px-2 py-0.5 bg-red-100 text-red-800 rounded">
                            {ep}
                          </span>
                        ))}
                      </div>
                    )}
                    {zone.blastRadius.affectedServices.length > 0 && (
                      <div>
                        <span className="font-semibold">Affected Services:</span>{' '}
                        {zone.blastRadius.affectedServices.map((svc, sIdx) => (
                          <span key={sIdx} className="ml-2 px-2 py-0.5 bg-orange-100 text-orange-800 rounded">
                            {svc}
                          </span>
                        ))}
                      </div>
                    )}
                    {zone.blastRadius.affectedServers > 0 && (
                      <div>
                        <span className="font-semibold">Affected Servers:</span>{' '}
                        <span className="ml-2">{zone.blastRadius.affectedServers} servers</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
