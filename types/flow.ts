export type HealthStatus = 'healthy' | 'degraded' | 'down' | 'unknown';
export type Layer = 'Infra' | 'DevOps' | 'App' | 'Middleware' | 'External' | 'Control';
export type Zone = 'External' | 'DMZ' | 'MZ' | 'Internal';
export type Trend = 'up' | 'down' | 'stable';
export type ConnectionType = 'data' | 'control' | 'management';
export type Protocol = 'HTTPS' | 'HTTP' | 'MTLS' | 'TLS' | 'TCP';

export interface GoldenSignal {
  value: number;
  unit: string;
  trend: Trend;
}

export interface GoldenSignals {
  latency: GoldenSignal;
  traffic: GoldenSignal;
  errorRate: GoldenSignal;
  saturation: GoldenSignal;
}

export interface Ownership {
  primary: string;
  secondary: string;
}

export interface Position {
  x: number;
  y: number;
}

export interface Connection {
  targetId: string;
  protocol: Protocol;
  port: number;
  type: ConnectionType;
  label?: string;
}

export interface PodInstance {
  id: string;
  name: string;
  health: HealthStatus;
  hostname?: string;
}

export interface ClusterInfo {
  instanceCount: number;
  healthyCount: number;
  pods?: PodInstance[];
  isCluster: boolean;
}

export interface HAInfo {
  isHA: boolean;
  vip?: string;
  primaryId?: string;
  standbyId?: string;
  activeInstance?: 'primary' | 'standby';
}

export interface CertificateInfo {
  hasTLS: boolean;
  tlsTermination: boolean;
  certificateExpiry?: Date;
  hostnames?: string[];
}

export interface DRInfo {
  isDR: boolean;
  site?: 'DC' | 'DR';
  drRoute?: boolean;
  dcRoute?: boolean;
}

export interface FlowComponent {
  id: string;
  name: string;
  checkpointId: string;
  zone: Zone;
  layer: Layer;
  health: HealthStatus;
  position: Position;
  connections: Connection[];
  goldenSignals: GoldenSignals;
  ownership: Ownership;
  downstreamImpact: string[];
  confidence: number;
  // New fields
  hostname?: string;
  ipAddress?: string;
  listenerPort?: number;
  clusterInfo?: ClusterInfo;
  haInfo?: HAInfo;
  certificateInfo?: CertificateInfo;
  drInfo?: DRInfo;
  isControlPlane?: boolean;
}
