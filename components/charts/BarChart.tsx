'use client';

interface BarData {
  label: string;
  value: number;
  color?: string;
}

interface BarChartProps {
  data: BarData[];
  height?: number;
  onBarClick?: (bar: BarData) => void;
  title?: string;
}

export default function BarChart({
  data,
  height = 200,
  onBarClick,
  title,
}: BarChartProps) {
  if (data.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-[var(--text-secondary)]">
        No data available
      </div>
    );
  }

  const padding = { top: 20, right: 20, bottom: 60, left: 50 };
  const svgWidth = 100; // Percentage-based viewBox
  const chartHeight = height;
  const innerWidth = svgWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;

  const maxValue = Math.max(...data.map(d => d.value));
  const barWidth = Math.max(2, (innerWidth / data.length) * 0.8);
  const barSpacing = (innerWidth / data.length) * 0.2;

  const scaleY = (value: number) => padding.top + innerHeight - (value / maxValue) * innerHeight;

  const defaultColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="w-full overflow-hidden">
      {title && (
        <div className="text-sm font-semibold mb-2">{title}</div>
      )}
      <div className="w-full" style={{ height: `${chartHeight}px` }}>
        <svg width="100%" height={chartHeight} viewBox={`0 0 ${svgWidth} ${chartHeight}`} preserveAspectRatio="none" className="block">
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padding.top + innerHeight * (1 - ratio);
          const value = maxValue * ratio;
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
                {value >= 1000 ? `${(value / 1000).toFixed(1)}K` : value.toFixed(0)}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {data.map((bar, index) => {
          const x = padding.left + index * (barWidth + barSpacing);
          const barHeight = innerHeight - scaleY(bar.value) + padding.top;
          const color = bar.color || defaultColors[index % defaultColors.length];

          return (
            <g key={index}>
              <rect
                x={x}
                y={scaleY(bar.value)}
                width={barWidth}
                height={barHeight}
                fill={color}
                className="cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => onBarClick?.(bar)}
              >
                <title>{bar.label}: {bar.value}</title>
              </rect>
              {/* Label */}
              <text
                x={x + barWidth / 2}
                y={chartHeight - 10}
                textAnchor="middle"
                fontSize="8"
                fill="#6b7280"
                transform={`rotate(-45, ${x + barWidth / 2}, ${chartHeight - 10})`}
              >
                {bar.label}
              </text>
              {/* Value on bar */}
              {bar.value > 0 && (
                <text
                  x={x + barWidth / 2}
                  y={scaleY(bar.value) - 2}
                  textAnchor="middle"
                  fontSize="8"
                  fill="#374151"
                  fontWeight="600"
                >
                  {bar.value >= 1000 ? `${(bar.value / 1000).toFixed(1)}K` : bar.value}
                </text>
              )}
            </g>
          );
        })}
        </svg>
      </div>
    </div>
  );
}
