'use client';

interface DependencyNode {
  id: string;
  name: string;
  type: 'service' | 'external';
  status: 'healthy' | 'degraded' | 'down';
}

interface DependencyEdge {
  from: string;
  to: string;
  type: 'upstream' | 'downstream';
}

interface DependencyGraphProps {
  nodes: DependencyNode[];
  edges: DependencyEdge[];
  selectedNodeId?: string | null;
  onNodeClick?: (nodeId: string) => void;
}

export default function DependencyGraph({
  nodes,
  edges,
  selectedNodeId,
  onNodeClick,
}: DependencyGraphProps) {
  if (nodes.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-[var(--text-secondary)]">
        No dependency data available
      </div>
    );
  }

  // Simple force-directed layout simulation
  const nodePositions: Record<string, { x: number; y: number }> = {};
  const width = 600;
  const height = 400;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) / 3;

  // Position nodes in a circle
  nodes.forEach((node, index) => {
    const angle = (index / nodes.length) * 2 * Math.PI;
    nodePositions[node.id] = {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
    };
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return '#10b981';
      case 'degraded':
        return '#f59e0b';
      case 'down':
        return '#ef4444';
      default:
        return '#9ca3af';
    }
  };

  return (
    <div className="w-full overflow-auto">
      <svg width={width} height={height} className="block">
        {/* Draw edges */}
        {edges.map((edge, index) => {
          const fromNode = nodePositions[edge.from];
          const toNode = nodePositions[edge.to];
          if (!fromNode || !toNode) return null;

          const isSelected = selectedNodeId === edge.from || selectedNodeId === edge.to;
          const strokeColor = edge.type === 'upstream' ? '#3b82f6' : '#10b981';
          const strokeWidth = isSelected ? 3 : 2;
          const opacity = isSelected ? 1 : 0.6;

          return (
            <line
              key={index}
              x1={fromNode.x}
              y1={fromNode.y}
              x2={toNode.x}
              y2={toNode.y}
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              opacity={opacity}
              markerEnd="url(#arrowhead)"
            />
          );
        })}

        {/* Arrow marker */}
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="3"
            orient="auto"
          >
            <polygon points="0 0, 10 3, 0 6" fill="#3b82f6" />
          </marker>
        </defs>

        {/* Draw nodes */}
        {nodes.map((node) => {
          const pos = nodePositions[node.id];
          if (!pos) return null;

          const isSelected = selectedNodeId === node.id;
          const nodeRadius = isSelected ? 35 : 30;
          const statusColor = getStatusColor(node.status);

          return (
            <g key={node.id}>
              {/* Node circle */}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={nodeRadius}
                fill="white"
                stroke={isSelected ? '#3b82f6' : statusColor}
                strokeWidth={isSelected ? 4 : 3}
                className="cursor-pointer hover:r-8 transition-all"
                onClick={() => onNodeClick?.(node.id)}
              />
              {/* Status indicator */}
              <circle
                cx={pos.x}
                cy={pos.y - 15}
                r="6"
                fill={statusColor}
                stroke="white"
                strokeWidth="2"
              />
              {/* Node label */}
              <text
                x={pos.x}
                y={pos.y + 5}
                textAnchor="middle"
                fontSize="11"
                fill="#374151"
                fontWeight="600"
                className="pointer-events-none"
              >
                {node.name.length > 12 ? node.name.substring(0, 12) + '...' : node.name}
              </text>
              {/* Type badge */}
              {node.type === 'external' && (
                <text
                  x={pos.x}
                  y={pos.y + 20}
                  textAnchor="middle"
                  fontSize="8"
                  fill="#6b7280"
                  className="pointer-events-none"
                >
                  External
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
