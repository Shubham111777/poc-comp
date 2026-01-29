'use client';

import { FlowComponent, HealthStatus } from '@/types/flow';

interface FlowDetailPanelProps {
  component: FlowComponent | null;
  flowHealthScore: number;
  probableRootCause: FlowComponent | undefined;
  rootCauseConfidence: number;
  components?: FlowComponent[];
}

export default function FlowDetailPanel({
  component,
  flowHealthScore,
  probableRootCause,
  rootCauseConfidence,
  components = [],
}: FlowDetailPanelProps) {
  if (!component) {
    return (
      <div className="p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-2">System Flow Overview</h2>
          <div className="bg-[var(--surface)] rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-[var(--text-secondary)]">Flow Health Score</span>
              <span className={`text-2xl font-bold ${
                flowHealthScore >= 90 ? 'text-green-600' :
                flowHealthScore >= 70 ? 'text-yellow-600' :
                'text-red-600'
              }`}>
                {flowHealthScore}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${
                  flowHealthScore >= 90 ? 'bg-green-600' :
                  flowHealthScore >= 70 ? 'bg-yellow-600' :
                  'bg-red-600'
                }`}
                style={{ width: `${flowHealthScore}%` }}
              />
            </div>
          </div>
        </div>

        {probableRootCause && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-2">Probable Root Cause</h3>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="font-medium text-red-900 mb-1">
                {probableRootCause.name}
              </div>
              <div className="text-xs text-red-700 mb-2">
                {probableRootCause.checkpointId} • {probableRootCause.layer}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[var(--text-secondary)]">Confidence:</span>
                <span className="text-xs font-semibold">{rootCauseConfidence}%</span>
              </div>
            </div>
          </div>
        )}

        <div className="text-sm text-[var(--text-secondary)]">
          <p>Hover over any component in the flow diagram to see detailed information.</p>
        </div>
      </div>
    );
  }

  const getHealthColor = (health: HealthStatus) => {
    switch (health) {
      case 'healthy':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'degraded':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'down':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-[var(--foreground-secondary)] bg-gray-50 border-gray-200';
    }
  };

  const getHealthBadge = (health: HealthStatus) => {
    switch (health) {
      case 'healthy':
        return '✓ Healthy';
      case 'degraded':
        return '⚠ Degraded';
      case 'down':
        return '✗ Down';
      default:
        return '? Unknown';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return '↗';
      case 'down':
        return '↘';
      default:
        return '→';
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">{component.name}</h2>
        <div className="flex flex-wrap gap-2 mb-3">
          <span className={`px-2 py-1 rounded text-xs font-medium border ${getHealthColor(component.health)}`}>
            {getHealthBadge(component.health)}
          </span>
          <span className="px-2 py-1 rounded text-xs bg-blue-100 text-blue-700 border border-blue-200">
            {component.checkpointId}
          </span>
        </div>
          <div className="space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-[var(--text-secondary)]">Zone:</span>
            <span className="font-medium">{component.zone}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--text-secondary)]">Layer:</span>
            <span className="font-medium">{component.layer}</span>
          </div>
          {component.hostname && (
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Hostname:</span>
              <span className="font-medium font-mono text-xs">{component.hostname}</span>
            </div>
          )}
          {component.ipAddress && (
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">IP Address:</span>
              <span className="font-medium font-mono text-xs">{component.ipAddress}</span>
            </div>
          )}
          {component.listenerPort && (
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Listener Port:</span>
              <span className="font-medium">{component.listenerPort}</span>
            </div>
          )}
          {component.drInfo?.isDR && (
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">DR Site:</span>
              <span className="font-medium">{component.drInfo.site}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-[var(--text-secondary)]">Confidence:</span>
            <span className="font-medium">{component.confidence}%</span>
          </div>
        </div>

        {/* Cluster Information */}
        {component.clusterInfo?.isCluster && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-3">Cluster Information</h3>
            <div className="bg-gray-50 rounded-lg p-4 border border-[var(--border-color)]">
              <div className="grid grid-cols-2 gap-4 mb-3">
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">Total Instances</div>
                  <div className="text-lg font-semibold">{component.clusterInfo.instanceCount}</div>
                </div>
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">Healthy Instances</div>
                  <div className="text-lg font-semibold text-green-600">{component.clusterInfo.healthyCount}</div>
                </div>
              </div>
              {component.clusterInfo.pods && component.clusterInfo.pods.length > 0 && (
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-2">Pod Status</div>
                  <div className="space-y-1">
                    {component.clusterInfo.pods.map((pod) => (
                      <div key={pod.id} className="flex items-center justify-between text-xs">
                        <span>{pod.name}</span>
                        <span className={`px-2 py-0.5 rounded text-xs ${
                          pod.health === 'healthy' ? 'bg-green-100 text-green-800' :
                          pod.health === 'degraded' ? 'bg-yellow-100 text-yellow-800' :
                          pod.health === 'down' ? 'bg-red-100 text-red-800' :
                          'bg-[var(--surface)] text-gray-800'
                        }`}>
                          {pod.health}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* HA Information */}
        {component.haInfo?.isHA && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-3">High Availability</h3>
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <div className="space-y-2">
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">Virtual IP (VIP)</div>
                  <div className="font-medium font-mono text-sm">{component.haInfo.vip}</div>
                </div>
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">Active Instance</div>
                  <div className="font-medium capitalize">{component.haInfo.activeInstance}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Certificate Information */}
        {component.certificateInfo?.hasTLS && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-3">Certificate & TLS</h3>
            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[var(--text-secondary)]">TLS Termination:</span>
                  <span className="font-medium">{component.certificateInfo.tlsTermination ? 'Yes' : 'No'}</span>
                </div>
                {component.certificateInfo.hostnames && component.certificateInfo.hostnames.length > 0 && (
                  <div>
                    <div className="text-xs text-[var(--text-secondary)] mb-1">Hostnames:</div>
                    <div className="space-y-1">
                      {component.certificateInfo.hostnames.map((hostname, idx) => (
                        <div key={idx} className="font-mono text-xs">{hostname}</div>
                      ))}
                    </div>
                  </div>
                )}
                {component.certificateInfo.certificateExpiry && (
                  <div>
                    <div className="text-xs text-[var(--text-secondary)] mb-1">Certificate Expiry</div>
                    <div className="font-medium text-sm">
                      {component.certificateInfo.certificateExpiry.toLocaleDateString()}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {Math.ceil((component.certificateInfo.certificateExpiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24))} days remaining
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* DR Information */}
        {component.drInfo?.isDR && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold mb-3">Disaster Recovery</h3>
            <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
              <div className="space-y-2">
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">Current Site</div>
                  <div className="font-medium">{component.drInfo.site}</div>
                </div>
                <div className="flex gap-4">
                  <div>
                    <div className="text-xs text-[var(--text-secondary)] mb-1">DC Route</div>
                    <div className={`w-3 h-3 rounded-full ${component.drInfo.dcRoute ? 'bg-green-500' : 'bg-gray-300'}`} />
                  </div>
                  <div>
                    <div className="text-xs text-[var(--text-secondary)] mb-1">DR Route</div>
                    <div className={`w-3 h-3 rounded-full ${component.drInfo.drRoute ? 'bg-green-500' : 'bg-gray-300'}`} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Control Plane Indicator */}
        {component.isControlPlane && (
          <div className="mb-6">
            <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
              <div className="text-sm font-semibold text-purple-700">
                Control Plane Component
              </div>
              <div className="text-xs text-[var(--text-secondary)] mt-1">
                Manages components via MTLS connections
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mb-6">
        <h3 className="text-sm font-semibold mb-3">Golden Signals</h3>
        <div className="space-y-3">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-[var(--text-secondary)]">Latency</span>
              <span className="text-xs font-medium">
                {component.goldenSignals.latency.value} {component.goldenSignals.latency.unit}
                <span className="ml-1">{getTrendIcon(component.goldenSignals.latency.trend)}</span>
              </span>
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-[var(--text-secondary)]">Traffic</span>
              <span className="text-xs font-medium">
                {component.goldenSignals.traffic.value} {component.goldenSignals.traffic.unit}
                <span className="ml-1">{getTrendIcon(component.goldenSignals.traffic.trend)}</span>
              </span>
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-[var(--text-secondary)]">Error Rate</span>
              <span className="text-xs font-medium">
                {component.goldenSignals.errorRate.value} {component.goldenSignals.errorRate.unit}
                <span className="ml-1">{getTrendIcon(component.goldenSignals.errorRate.trend)}</span>
              </span>
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-[var(--text-secondary)]">Saturation</span>
              <span className="text-xs font-medium">
                {component.goldenSignals.saturation.value} {component.goldenSignals.saturation.unit}
                <span className="ml-1">{getTrendIcon(component.goldenSignals.saturation.trend)}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-sm font-semibold mb-3">Ownership</h3>
        <div className="space-y-2">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs text-[var(--text-secondary)] mb-1">Primary</div>
            <div className="font-medium text-sm">{component.ownership.primary}</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs text-[var(--text-secondary)] mb-1">Secondary</div>
            <div className="font-medium text-sm">{component.ownership.secondary}</div>
          </div>
        </div>
      </div>

      {/* Connections */}
      {component.connections && component.connections.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold mb-3">Connections</h3>
          <div className="space-y-2">
            {component.connections.map((conn, idx) => {
              const targetComponent = components?.find(c => c.id === conn.targetId);
              const isControl = conn.type === 'control' || conn.type === 'management';
              return (
                <div
                  key={idx}
                  className={`p-3 rounded-lg border ${
                    isControl
                      ? 'bg-purple-50 border-purple-200'
                      : 'bg-blue-50 border-blue-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">
                      {targetComponent?.name || conn.targetId}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      isControl
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {conn.type}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] font-mono">
                    {conn.label || `${conn.protocol} ${conn.port}`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {component.downstreamImpact.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold mb-3">Downstream Impact</h3>
          <div className="space-y-1">
            {component.downstreamImpact.map((impact, idx) => (
              <div key={idx} className="text-sm bg-yellow-50 border border-yellow-200 rounded px-3 py-2">
                {impact}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
