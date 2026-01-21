'use client';

interface DataPoint {
  timestamp: Date;
  value: number;
  label?: string;
}

interface Series {
  name: string;
  data: DataPoint[];
  color?: string;
}

interface MultiLineChartProps {
  series: Series[];
  height?: number;
  showPoints?: boolean;
  onPointClick?: (point: DataPoint, seriesName: string) => void;
  title?: string;
  yAxisLabel?: string;
}

export default function MultiLineChart({
  series,
  height = 200,
  showPoints = true,
  onPointClick,
  title,
  yAxisLabel,
}: MultiLineChartProps) {
  if (series.length === 0 || series.every(s => s.data.length === 0)) {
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

  // Get all data points from all series
  const allDataPoints = series.flatMap(s => s.data);
  const minValue = Math.min(...allDataPoints.map(d => d.value));
  const maxValue = Math.max(...allDataPoints.map(d => d.value));
  const valueRange = maxValue - minValue || 1;

  // Use the first series to determine time range
  const timeRange = series[0]?.data.length - 1 || 1;

  const defaultColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

  const formatValue = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toFixed(1);
  };

  const scaleX = (index: number) => padding.left + (index / timeRange) * innerWidth;
  const scaleY = (value: number) => padding.top + innerHeight - ((value - minValue) / valueRange) * innerHeight;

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
                  stroke="#e5e7eb"
                  strokeWidth="1"
                  strokeDasharray="2,2"
                />
                <text
                  x={padding.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#6b7280"
                >
                  {formatValue(value)}
                </text>
              </g>
            );
          })}

          {/* Draw lines for each series */}
          {series.map((serie, seriesIndex) => {
            const color = serie.color || defaultColors[seriesIndex % defaultColors.length];

            const pathData = serie.data
              .map((point, index) => `${index === 0 ? 'M' : 'L'} ${scaleX(index)} ${scaleY(point.value)}`)
              .join(' ');

            return (
              <g key={seriesIndex}>
                <path
                  d={pathData}
                  fill="none"
                  stroke={color}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                    {/* Data points */}
                    {showPoints && serie.data.map((point, index) => {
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
                          r="3"
                          fill={color}
                          stroke="white"
                          strokeWidth="1.5"
                          className="cursor-pointer hover:r-4 transition-all"
                          onClick={() => onPointClick?.(point, serie.name)}
                        >
                          <title>{serie.name}: {formatValue(point.value)} at {timeString}</title>
                        </circle>
                      );
                    })}
              </g>
            );
          })}

          {/* X-axis label */}
          <text
            x={padding.left + innerWidth / 2}
            y={chartHeight - 5}
            textAnchor="middle"
            fontSize="10"
            fill="#6b7280"
          >
            Time
          </text>
        </svg>
      </div>
      {yAxisLabel && (
        <div className="text-xs text-[var(--text-secondary)] mt-1 text-center">{yAxisLabel}</div>
      )}
      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-2 text-xs">
        {series.map((serie, index) => {
          const color = serie.color || defaultColors[index % defaultColors.length];
          return (
            <div key={index} className="flex items-center gap-1.5">
              <div className="w-4 h-1" style={{ backgroundColor: color }} />
              <span className="text-[var(--text-secondary)]">{serie.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
