'use client';

interface PieData {
  label: string;
  value: number;
  color?: string;
}

interface PieChartProps {
  data: PieData[];
  size?: number;
  onSliceClick?: (slice: PieData) => void;
  title?: string;
}

export default function PieChart({
  data,
  size = 200,
  onSliceClick,
  title,
}: PieChartProps) {
  if (data.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-[var(--text-secondary)]">
        No data available
      </div>
    );
  }

  const total = data.reduce((sum, d) => sum + d.value, 0);
  if (total === 0) {
    return (
      <div className="h-full flex items-center justify-center text-[var(--text-secondary)]">
        No data available
      </div>
    );
  }

  const centerX = size / 2;
  const centerY = size / 2;
  const radius = size / 2 - 20;

  const defaultColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  let currentAngle = -Math.PI / 2; // Start at top

  const slices = data.map((item, index) => {
    const angle = (item.value / total) * 2 * Math.PI;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle = endAngle;

    const x1 = centerX + radius * Math.cos(startAngle);
    const y1 = centerY + radius * Math.sin(startAngle);
    const x2 = centerX + radius * Math.cos(endAngle);
    const y2 = centerY + radius * Math.sin(endAngle);

    const largeArcFlag = angle > Math.PI ? 1 : 0;

    const pathData = [
      `M ${centerX} ${centerY}`,
      `L ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      'Z',
    ].join(' ');

    const color = item.color || defaultColors[index % defaultColors.length];
    const percentage = ((item.value / total) * 100).toFixed(1);

    return {
      ...item,
      pathData,
      color,
      percentage,
      midAngle: startAngle + angle / 2,
      labelX: centerX + (radius * 0.7) * Math.cos(startAngle + angle / 2),
      labelY: centerY + (radius * 0.7) * Math.sin(startAngle + angle / 2),
    };
  });

  return (
    <div className="w-full">
      {title && (
        <div className="text-sm font-semibold mb-2">{title}</div>
      )}
      <div className="flex items-center gap-6">
        <svg width={size} height={size} className="overflow-visible">
          {slices.map((slice, index) => (
            <g key={index}>
              <path
                d={slice.pathData}
                fill={slice.color}
                stroke="white"
                strokeWidth="2"
                className="cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => onSliceClick?.(slice)}
              >
                <title>{slice.label}: {slice.value} ({slice.percentage}%)</title>
              </path>
              {/* Label */}
              {Number(slice.percentage) > 5 && (
                <text
                  x={slice.labelX}
                  y={slice.labelY}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="11"
                  fill="white"
                  fontWeight="600"
                >
                  {slice.percentage}%
                </text>
              )}
            </g>
          ))}
        </svg>
        <div className="flex-1 space-y-2">
          {slices.map((slice, index) => (
            <div key={index} className="flex items-center gap-2">
              <div
                className="w-4 h-4 rounded"
                style={{ backgroundColor: slice.color }}
              />
              <span className="text-sm">{slice.label}</span>
              <span className="text-sm text-[var(--text-secondary)] ml-auto">
                {slice.value} ({slice.percentage}%)
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
