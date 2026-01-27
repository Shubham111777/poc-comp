'use client';

interface DataPoint {
  timestamp: Date;
  value: number;
  label?: string;
}

interface LineChartProps {
  data: DataPoint[];
  height?: number;
  color?: string;
  showPoints?: boolean;
  onPointClick?: (point: DataPoint) => void;
  title?: string;
  yAxisLabel?: string;
}

export default function LineChart({
  data,
  height = 200,
  color = '#3b82f6',
  showPoints = true,
  onPointClick,
  title,
  yAxisLabel,
}: LineChartProps) {
  if (data.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-[var(--text-secondary)]">
        No data available
      </div>
    );
  }

  const padding = { top: 20, right: 20, bottom: 40, left: 50 };
  const chartHeight = height;
  const chartWidth = 600; // Fixed width for consistent rendering
  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;

  // Calculate scales
  const minValue = Math.min(...data.map(d => d.value));
  const maxValue = Math.max(...data.map(d => d.value));
  const valueRange = maxValue - minValue || 1;
  const timeRange = data.length - 1 || 1;

  const scaleX = (index: number) => padding.left + (index / timeRange) * innerWidth;
  const scaleY = (value: number) => padding.top + innerHeight - ((value - minValue) / valueRange) * innerHeight;

  // Generate path for line
  const pathData = data
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${scaleX(index)} ${scaleY(point.value)}`)
    .join(' ');

  // Format value for display
  const formatValue = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toFixed(1);
  };

  return (
    <div className="w-full overflow-hidden">
      {title && (
        <div className="text-sm font-semibold mb-2">{title}</div>
      )}
      <div className="w-full overflow-x-auto">
        <svg 
          width={chartWidth} 
          height={chartHeight} 
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="block"
        >
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padding.top + innerHeight * (1 - ratio);
            const value = minValue + valueRange * ratio;
            return (
              <g key={ratio}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={padding.left + innerWidth}
                  y2={y}
                  stroke="var(--chart-grid)"
                  strokeWidth="1"
                  strokeDasharray="2,2"
                  opacity="0.3"
                />
                <text
                  x={padding.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--chart-axis)"
                >
                  {formatValue(value)}
                </text>
              </g>
            );
          })}

          {/* X-axis labels */}
          {data.length > 0 && (
            <>
              <text
                x={padding.left + innerWidth / 2}
                y={chartHeight - 5}
                textAnchor="middle"
                fontSize="10"
                fill="var(--chart-axis)"
              >
                Time
              </text>
              {data.length <= 10 && data.map((point, index) => {
                if (index % Math.ceil(data.length / 5) === 0 || index === data.length - 1) {
                  return (
                    <text
                      key={index}
                      x={scaleX(index)}
                      y={chartHeight - 15}
                      textAnchor="middle"
                      fontSize="9"
                      fill="var(--chart-axis)"
                    >
                      {point.timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </text>
                  );
                }
                return null;
              })}
            </>
          )}

          {/* Line */}
          <path
            d={pathData}
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data points */}
          {showPoints && data.map((point, index) => {
            // Format timestamp consistently to avoid hydration errors
            const timeString = point.timestamp.toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              second: '2-digit',
              hour12: true,
            });
            return (
              <circle
                key={index}
                cx={scaleX(index)}
                cy={scaleY(point.value)}
                r="3.5"
                fill={color}
                stroke="var(--surface)"
                strokeWidth="2"
                className="cursor-pointer hover:r-5 transition-all"
                onClick={() => onPointClick?.(point)}
              >
                <title>{point.label || `${formatValue(point.value)} at ${timeString}`}</title>
              </circle>
            );
          })}
        </svg>
      </div>
      {yAxisLabel && (
        <div className="text-xs text-[var(--text-secondary)] mt-1 text-center">{yAxisLabel}</div>
      )}
    </div>
  );
}
