// RCA Scoring Logic - Deterministic and Transparent

export interface RCASignal {
  type: 'METRIC' | 'LOG' | 'TRACE' | 'KUBERNETES';
  description: string;
  timestamp: Date;
  score: number;
  evidence?: {
    metric?: string;
    log?: string;
    trace?: string;
    kubernetes?: string;
  };
}

// RCA Scoring Rules (Hardcoded)
const SCORING_RULES: Record<string, number> = {
  // Metrics Signals
  'DISK_PRESSURE_DETECTED': 40,
  'OOM_ERRORS_DETECTED': 35,
  'NODE_NOT_READY': 30,
  'HIGH_IO_WAIT': 20,
  'CPU_THRESHOLD_EXCEEDED': 25,
  'MEMORY_PRESSURE': 30,
  'NETWORK_ERRORS': 25,
  
  // Logs Signals
  'ERROR_COUNT_HIGH': 20,
  'OOM_PATTERN': 35,
  'DISK_PATTERN': 40,
  'KERNEL_ERROR': 30,
  'REPEATED_FAILURES': 25,
  
  // Traces Signals
  'LATENCY_SPIKE': 15,
  'ERROR_SPANS': 20,
  'INFRA_HOP_DELAY': 15,
  
  // Kubernetes Signals
  'POD_RESTART_SPIKE': 20,
  'NODE_PRESSURE': 30,
  'POD_EVICTIONS': 35,
  'CRASHLOOP_BACKOFF': 40,
  'PENDING_SCHEDULING': 25,
  'CONTAINER_OOM_KILLED': 35,
};

export function calculateRCAScore(signals: RCASignal[]): {
  primary: RCASignal[];
  secondary: RCASignal[];
  contextual: RCASignal[];
} {
  // Sort by score descending
  const sorted = [...signals].sort((a, b) => b.score - a.score);
  
  // Categorize based on score thresholds
  const primary = sorted.filter(s => s.score >= 60);
  const secondary = sorted.filter(s => s.score >= 30 && s.score < 60);
  const contextual = sorted.filter(s => s.score < 30);
  
  return {
    primary: primary.slice(0, 2), // Top 1-2
    secondary: secondary.slice(0, 3), // Next 2-3
    contextual: contextual.slice(0, 5), // Remaining context
  };
}

export function getScoreForSignal(signalType: string): number {
  return SCORING_RULES[signalType] || 10; // Default score for unknown signals
}

export function generateRCASignals(
  type: 'SERVER' | 'NODE' | 'POD',
  health: 'CRITICAL' | 'DEGRADED',
  context?: Record<string, any>
): RCASignal[] {
  const signals: RCASignal[] = [];
  const now = new Date();
  
  if (type === 'SERVER') {
    if (health === 'CRITICAL') {
      signals.push({
        type: 'METRIC',
        description: 'Disk usage reached 98% on /data',
        timestamp: new Date(now.getTime() - 35 * 60 * 1000),
        score: getScoreForSignal('DISK_PRESSURE_DETECTED'),
        evidence: { metric: 'Disk usage: 98%' },
      });
      signals.push({
        type: 'LOG',
        description: 'Disk write failures detected',
        timestamp: new Date(now.getTime() - 33 * 60 * 1000),
        score: getScoreForSignal('DISK_PATTERN'),
        evidence: { log: 'kernel: Disk write failed' },
      });
      signals.push({
        type: 'METRIC',
        description: 'High I/O wait detected',
        timestamp: new Date(now.getTime() - 30 * 60 * 1000),
        score: getScoreForSignal('HIGH_IO_WAIT'),
        evidence: { metric: 'CPU I/O wait: 85%' },
      });
    } else {
      signals.push({
        type: 'METRIC',
        description: 'High Memory Usage (85%)',
        timestamp: new Date(now.getTime() - 15 * 60 * 1000),
        score: getScoreForSignal('MEMORY_PRESSURE'),
        evidence: { metric: 'Memory usage: 85%' },
      });
    }
  } else if (type === 'NODE') {
    if (health === 'CRITICAL') {
      signals.push({
        type: 'KUBERNETES',
        description: 'Disk pressure detected on node filesystem',
        timestamp: new Date(now.getTime() - 25 * 60 * 1000),
        score: getScoreForSignal('DISK_PRESSURE_DETECTED'),
        evidence: { kubernetes: 'Node condition: DiskPressure=True' },
      });
      signals.push({
        type: 'KUBERNETES',
        description: 'Pod eviction triggered by kubelet',
        timestamp: new Date(now.getTime() - 23 * 60 * 1000),
        score: getScoreForSignal('POD_EVICTIONS'),
        evidence: { kubernetes: 'Evicted pods: 5' },
      });
      signals.push({
        type: 'METRIC',
        description: 'High I/O wait',
        timestamp: new Date(now.getTime() - 20 * 60 * 1000),
        score: getScoreForSignal('HIGH_IO_WAIT'),
        evidence: { metric: 'CPU I/O wait: 80%' },
      });
      signals.push({
        type: 'LOG',
        description: 'kubelet disk pressure warnings',
        timestamp: new Date(now.getTime() - 22 * 60 * 1000),
        score: getScoreForSignal('ERROR_COUNT_HIGH'),
        evidence: { log: 'kubelet: Disk pressure warning' },
      });
    }
  } else if (type === 'POD') {
    signals.push({
      type: 'KUBERNETES',
      description: 'Container terminated due to OOMKilled',
      timestamp: new Date(now.getTime() - 18 * 60 * 1000),
      score: getScoreForSignal('CONTAINER_OOM_KILLED'),
      evidence: { kubernetes: 'Exit code: 137 (OOMKilled)' },
    });
    signals.push({
      type: 'KUBERNETES',
      description: 'Pod in CrashLoopBackOff state',
      timestamp: new Date(now.getTime() - 15 * 60 * 1000),
      score: getScoreForSignal('CRASHLOOP_BACKOFF'),
      evidence: { kubernetes: 'Restart count: 6' },
    });
    signals.push({
      type: 'METRIC',
      description: 'Memory usage reached limit',
      timestamp: new Date(now.getTime() - 16 * 60 * 1000),
      score: getScoreForSignal('MEMORY_PRESSURE'),
      evidence: { metric: 'Memory: 100%' },
    });
    signals.push({
      type: 'LOG',
      description: 'Java heap space error',
      timestamp: new Date(now.getTime() - 14 * 60 * 1000),
      score: getScoreForSignal('OOM_PATTERN'),
      evidence: { log: 'java.lang.OutOfMemoryError' },
    });
  }
  
  return signals;
}
