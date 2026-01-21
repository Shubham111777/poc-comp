'use client';

interface TimelineEvent {
  timestamp: Date;
  status: 'working' | 'degraded' | 'failed';
  label?: string;
}

interface TimelineChartProps {
  events: TimelineEvent[];
  height?: number;
  title?: string;
}

export default function TimelineChart({
  events,
  height = 200,
  title,
}: TimelineChartProps) {
  if (events.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-[var(--text-secondary)]">
        No timeline data available
      </div>
    );
  }

  // Sort events by timestamp
  const sortedEvents = [...events].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  
  // Get time range
  const now = new Date();
  const oldestEvent = sortedEvents[0];
  const timeRange = now.getTime() - oldestEvent.timestamp.getTime();
  
  const padding = { top: 60, right: 20, bottom: 80, left: 20 };
  const chartWidth = 600;
  const chartHeight = height;
  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'working':
        return '#10b981'; // green
      case 'degraded':
        return '#f59e0b'; // yellow
      case 'failed':
        return '#ef4444'; // red
      default:
        return '#9ca3af'; // gray
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'working':
        return 'Working';
      case 'degraded':
        return 'Degraded';
      case 'failed':
        return 'Failed';
      default:
        return 'Unknown';
    }
  };

  // Calculate x position for timestamp
  const getXPosition = (timestamp: Date) => {
    const timeOffset = timestamp.getTime() - oldestEvent.timestamp.getTime();
    return padding.left + (timeOffset / timeRange) * innerWidth;
  };

  // Format time for display
  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `${diffMins} min ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    }
  };

  return (
    <div className="w-full overflow-hidden">
      {title && (
        <div className="text-sm font-semibold mb-2">{title}</div>
      )}
      <div className="w-full" style={{ height: `${chartHeight}px` }}>
        <svg
          width="100%"
          height={chartHeight}
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          preserveAspectRatio="none"
          className="block"
        >
          {/* Background timeline line */}
          <line
            x1={padding.left}
            y1={padding.top + innerHeight / 2}
            x2={padding.left + innerWidth}
            y2={padding.top + innerHeight / 2}
            stroke="#e5e7eb"
            strokeWidth="2"
          />

          {/* Draw status segments */}
          {sortedEvents.map((event, index) => {
            const nextEvent = sortedEvents[index + 1];
            const x1 = getXPosition(event.timestamp);
            const x2 = nextEvent ? getXPosition(nextEvent.timestamp) : padding.left + innerWidth;
            const y = padding.top + innerHeight / 2;
            const color = getStatusColor(event.status);

            // Smart overlap detection and prevention
            const prevEvent = index > 0 ? sortedEvents[index - 1] : null;
            const prevX = prevEvent ? getXPosition(prevEvent.timestamp) : -Infinity;
            const minSpacing = 100; // Minimum spacing between labels to avoid overlap
            const spacing = x1 - prevX;
            
            // Alternate label positions when too close
            const isEven = index % 2 === 0;
            const needsOffset = spacing < minSpacing;
            
            // Label positioning: alternate between top and bottom when crowded
            const labelY = needsOffset && !isEven ? y + 35 : y - 30;
            const timestampY = needsOffset && !isEven ? y - 15 : chartHeight - padding.bottom + 15;
            
            // Horizontal offset for very crowded areas
            const horizontalOffset = needsOffset ? (isEven ? -15 : 15) : 0;

            return (
              <g key={index}>
                {/* Status segment line */}
                <line
                  x1={x1}
                  y1={y}
                  x2={x2}
                  y2={y}
                  stroke={color}
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                {/* Event marker */}
                <circle
                  cx={x1}
                  cy={y}
                  r="8"
                  fill={color}
                  stroke="white"
                  strokeWidth="2"
                />
                {/* Connecting line from marker to label (when offset) */}
                {needsOffset && (
                  <line
                    x1={x1}
                    y1={y}
                    x2={x1 + horizontalOffset}
                    y2={labelY}
                    stroke={color}
                    strokeWidth="1"
                    strokeDasharray="2,2"
                    opacity="0.5"
                  />
                )}
                {/* Event label - positioned with smart offset to avoid overlap */}
                <text
                  x={x1 + horizontalOffset}
                  y={labelY}
                  textAnchor="middle"
                  fontSize="9"
                  fill={color}
                  fontWeight="600"
                  className="pointer-events-none"
                >
                  {event.label || getStatusLabel(event.status)}
                </text>
                {/* Timestamp - positioned with smart offset to avoid overlap */}
                <text
                  x={x1 + horizontalOffset}
                  y={timestampY}
                  textAnchor="middle"
                  fontSize="8"
                  fill="#6b7280"
                  className="pointer-events-none"
                >
                  {formatTime(event.timestamp)}
                </text>
                {/* Full timestamp on hover (via title) */}
                <title>
                  {event.label || getStatusLabel(event.status)} - {event.timestamp.toLocaleString()}
                </title>
              </g>
            );
          })}

          {/* Current time indicator */}
          <line
            x1={padding.left + innerWidth}
            y1={padding.top}
            x2={padding.left + innerWidth}
            y2={padding.top + innerHeight}
            stroke="#3b82f6"
            strokeWidth="2"
            strokeDasharray="4,4"
          />
          <text
            x={padding.left + innerWidth}
            y={padding.top - 5}
            textAnchor="end"
            fontSize="9"
            fill="#3b82f6"
            fontWeight="600"
          >
            Now
          </text>

          {/* Legend */}
          <g transform={`translate(${padding.left}, ${padding.top - 35})`}>
            <circle cx="0" cy="0" r="4" fill="#10b981" />
            <text x="8" y="4" fontSize="9" fill="#6b7280">Working</text>
            
            <circle cx="60" cy="0" r="4" fill="#f59e0b" />
            <text x="68" y="4" fontSize="9" fill="#6b7280">Degraded</text>
            
            <circle cx="130" cy="0" r="4" fill="#ef4444" />
            <text x="138" y="4" fontSize="9" fill="#6b7280">Failed</text>
          </g>
        </svg>
      </div>
    </div>
  );
}
