'use client';

import { useState, useRef, useEffect } from 'react';
import { FlowComponent, HealthStatus } from '@/types/flow';

interface FlowDiagramProps {
  components: FlowComponent[];
  selectedComponentId: string | null;
  hoveredComponentId: string | null;
  onComponentHover: (componentId: string | null) => void;
  onComponentClick: (componentId: string) => void;
}

export default function FlowDiagram({
  components,
  selectedComponentId,
  hoveredComponentId,
  onComponentHover,
  onComponentClick,
}: FlowDiagramProps) {
  const [zoom, setZoom] = useState(0.75); // Start zoomed out to show more of the diagram, slightly increased for better clarity
  const [pan, setPan] = useState({ x: 50, y: 50 }); // Start with slight offset
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  const getHealthColor = (health: HealthStatus) => {
    switch (health) {
      case 'healthy':
        return '#10b981'; // green
      case 'degraded':
        return '#f59e0b'; // amber
      case 'down':
        return '#ef4444'; // red
      default:
        return '#9ca3af'; // grey
    }
  };

  const getHealthBorderColor = (health: HealthStatus, isHovered: boolean, isSelected: boolean) => {
    if (isSelected) return '#3b82f6'; // blue
    if (isHovered) return getHealthColor(health);
    return '#e5e5e5';
  };

  const getZoneColor = (zone: string) => {
    switch (zone) {
      case 'External':
        return 'rgba(59, 130, 246, 0.1)';
      case 'DMZ':
        return 'rgba(239, 68, 68, 0.1)';
      case 'MZ':
        return 'rgba(245, 158, 11, 0.1)';
      case 'Internal':
        return 'rgba(16, 185, 129, 0.1)';
      default:
        return 'rgba(156, 163, 175, 0.1)';
    }
  };

  // Find upstream and downstream components for highlighting
  const getConnectedComponents = (componentId: string) => {
    const component = components.find(c => c.id === componentId);
    if (!component) return { upstream: [], downstream: [] };

    const upstream = components.filter(c => 
      c.connections.some(conn => conn.targetId === componentId)
    );
    const downstream = component.connections
      .map(conn => components.find(c => c.id === conn.targetId))
      .filter(Boolean) as FlowComponent[];

    return { upstream, downstream };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    // Allow dragging with left mouse button (no need for Ctrl key)
    // But prevent dragging when clicking on component boxes
    if (e.button === 0 && (e.target as HTMLElement).closest('.flow-component-box') === null) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      e.preventDefault();
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
      e.preventDefault();
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (isDragging) {
      setIsDragging(false);
      e.preventDefault();
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setZoom(prev => Math.max(0.5, Math.min(2, prev * delta)));
  };

  const connectedComponents = hoveredComponentId || selectedComponentId
    ? getConnectedComponents(hoveredComponentId || selectedComponentId || '')
    : { upstream: [], downstream: [] };

  const activeComponentId = hoveredComponentId || selectedComponentId;

  // Group components by zone for zone boundaries
  const zones = ['External', 'DMZ', 'MZ', 'Internal'];
  const zoneComponents = zones.map(zone => ({
    zone,
    components: components.filter(c => c.zone === zone),
  }));

  return (
    <div
      ref={canvasRef}
      className="w-full h-full overflow-hidden relative flow-canvas"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
      style={{ 
        cursor: isDragging ? 'grabbing' : 'grab',
        imageRendering: 'crisp-edges',
        WebkitFontSmoothing: 'antialiased',
        userSelect: 'none',
      }}
    >
      {/* Zone boundaries and connections */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          transformOrigin: '0 0',
        }}
        shapeRendering="geometricPrecision"
        textRendering="optimizeLegibility"
      >
        {zoneComponents.map((zoneGroup, idx) => {
          if (zoneGroup.components.length === 0) return null;
          const minX = Math.min(...zoneGroup.components.map(c => c.position.x)) - 40;
          const maxX = Math.max(...zoneGroup.components.map(c => c.position.x)) + 240; // Account for 200px box width
          const minY = Math.min(...zoneGroup.components.map(c => c.position.y)) - 40;
          const maxY = Math.max(...zoneGroup.components.map(c => c.position.y)) + 120; // Account for box height
          
          return (
            <g key={zoneGroup.zone}>
              <rect
                x={minX}
                y={minY}
                width={maxX - minX}
                height={maxY - minY}
                fill={getZoneColor(zoneGroup.zone)}
                stroke="#94a3b8"
                strokeWidth="3"
                strokeDasharray="8,4"
                opacity="0.6"
                shapeRendering="geometricPrecision"
              />
              <text
                x={minX + 10}
                y={minY + 20}
                fontSize="13"
                fontWeight="bold"
                fill="#334155"
              >
                {zoneGroup.zone} Zone
              </text>
            </g>
          );
        })}

        {/* Draw connections */}
        {components.map((component) => {
          return component.connections.map((connection) => {
            const target = components.find(c => c.id === connection.targetId);
            if (!target) return null;

            const isActive = activeComponentId === component.id || activeComponentId === connection.targetId;
            const isConnected = connectedComponents.upstream.some(c => c.id === component.id || c.id === connection.targetId) ||
                              connectedComponents.downstream.some(c => c.id === component.id || c.id === connection.targetId);

            // Calculate connection points (right edge of source, left edge of target)
            // Account for component width (clusters/HA pairs are wider)
            const sourceWidth = component.clusterInfo?.isCluster || component.haInfo?.isHA ? 240 : 200;
            const targetWidth = target.clusterInfo?.isCluster || target.haInfo?.isHA ? 240 : 200;
            
            const sourceX = component.position.x + sourceWidth;
            const sourceY = component.position.y + 50;
            const targetX = target.position.x;
            const targetY = target.position.y + 50;

            const isHighlighted = isActive || isConnected;
            const shouldShow = !activeComponentId || isHighlighted;

            // Determine connection style based on type
            const isControl = connection.type === 'control' || connection.type === 'management';
            const strokeDasharray = isControl ? '5,5' : 'none';
            const strokeColor = isControl 
              ? (isHighlighted ? '#8b5cf6' : '#6b7280') // Purple for control
              : (isHighlighted ? '#2563eb' : '#475569'); // Blue for data

            // Protocol label
            const midX = (sourceX + targetX) / 2;
            const midY = (sourceY + targetY) / 2 - 15;

            return (
              <g key={`${component.id}-${connection.targetId}-${connection.protocol}`}>
                <line
                  x1={sourceX}
                  y1={sourceY}
                  x2={targetX}
                  y2={targetY}
                  stroke={strokeColor}
                  strokeWidth={isHighlighted ? 4 : 3}
                  strokeDasharray={strokeDasharray}
                  opacity={shouldShow ? 1 : 0.2}
                  markerEnd={isHighlighted ? "url(#arrowhead-active)" : "url(#arrowhead)"}
                  shapeRendering="geometricPrecision"
                />
                {/* Protocol label */}
                {shouldShow && (
                  <g>
                    <rect
                      x={midX - 35}
                      y={midY - 8}
                      width={70}
                      height={16}
                      fill="white"
                      stroke={strokeColor}
                      strokeWidth="1"
                      rx="4"
                      opacity="0.9"
                    />
                    <text
                      x={midX}
                      y={midY + 4}
                      textAnchor="middle"
                      fontSize="10"
                      fill={strokeColor}
                      fontWeight="600"
                    >
                      {connection.label || `${connection.protocol} ${connection.port}`}
                    </text>
                  </g>
                )}
              </g>
            );
          });
        })}

        {/* Arrow marker definition */}
        <defs>
          <marker
            id="arrowhead"
            markerWidth="14"
            markerHeight="14"
            refX="11"
            refY="5"
            orient="auto"
          >
            <polygon points="0 0, 14 5, 0 10" fill="#475569" />
          </marker>
          <marker
            id="arrowhead-active"
            markerWidth="16"
            markerHeight="16"
            refX="13"
            refY="6"
            orient="auto"
          >
            <polygon points="0 0, 16 6, 0 12" fill="#2563eb" />
          </marker>
        </defs>
      </svg>

      {/* Component boxes */}
      <div
        className="absolute inset-0 pointer-events-auto"
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          transformOrigin: '0 0',
          willChange: 'transform',
          backfaceVisibility: 'hidden',
          WebkitFontSmoothing: 'antialiased',
          textRendering: 'optimizeLegibility',
        }}
      >
        {components.map((component) => {
          const isHovered = hoveredComponentId === component.id;
          const isSelected = selectedComponentId === component.id;
          const isActive = isHovered || isSelected;
          const isConnected = connectedComponents.upstream.some(c => c.id === component.id) ||
                            connectedComponents.downstream.some(c => c.id === component.id);
          const shouldDim = activeComponentId && !isActive && !isConnected;

          return (
            <div
              key={component.id}
              className="absolute"
              style={{
                left: `${component.position.x}px`,
                top: `${component.position.y}px`,
                opacity: shouldDim ? 0.3 : 1,
                transition: 'opacity 0.2s',
              }}
              onMouseEnter={() => onComponentHover(component.id)}
              onMouseLeave={() => onComponentHover(null)}
              onClick={() => onComponentClick(component.id)}
            >
              <div
                className="flow-component-box bg-[var(--surface)] dark:bg-gray-800 border-2 rounded-lg cursor-pointer transition-all hover:shadow-xl"
                style={{
                  width: component.clusterInfo?.isCluster ? '240px' : component.haInfo?.isHA ? '240px' : '200px',
                  minHeight: '100px',
                  borderColor: component.isControlPlane 
                    ? '#8b5cf6' 
                    : getHealthBorderColor(component.health, isHovered, isSelected),
                  borderWidth: isActive ? '4px' : '3px',
                  borderStyle: component.isControlPlane ? 'dashed' : 'solid',
                  boxShadow: isActive
                    ? `0 0 0 5px ${component.isControlPlane ? '#8b5cf680' : getHealthColor(component.health)}50, 0 6px 12px rgba(0,0,0,0.15)`
                    : '0 4px 8px rgba(0,0,0,0.12), 0 2px 4px rgba(0,0,0,0.08)',
                  transform: 'translateZ(0)',
                  WebkitFontSmoothing: 'antialiased',
                  textRendering: 'optimizeLegibility',
                  backgroundColor: isActive ? '#f8fafc' : component.isControlPlane ? '#f5f3ff' : '#ffffff',
                  pointerEvents: 'auto',
                }}
                onMouseDown={(e) => {
                  // Prevent dragging when clicking on component boxes
                  e.stopPropagation();
                }}
              >
                {/* Checkpoint badge */}
                <div className="absolute -top-3 -left-3 w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold border-3 border-white dark:border-gray-800 shadow-lg z-10">
                  {component.checkpointId.split('-')[1]}
                </div>

                {/* Certificate badge */}
                {component.certificateInfo?.tlsTermination && (
                  <div className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-green-500 text-white flex items-center justify-center text-xs font-bold border-2 border-white dark:border-gray-800 shadow-md z-10" title="TLS Termination">
                    🔒
                  </div>
                )}

                {/* DR badge */}
                {component.drInfo?.isDR && (
                  <div className="absolute top-1 right-1 px-1.5 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded text-xs font-semibold border border-purple-200 dark:border-purple-800">
                    DR
                  </div>
                )}

                {/* Component content */}
                <div className="p-4 pt-6">
                  <div className="font-bold text-sm mb-2 leading-tight text-[var(--foreground)] dark:text-gray-100">
                    {component.name}
                    {component.isControlPlane && <span className="ml-1 text-purple-600">(Control)</span>}
                  </div>
                  
                  {/* Cluster info */}
                  {component.clusterInfo?.isCluster && (
                    <div className="mb-2 p-2 bg-gray-50 dark:bg-gray-900 rounded border border-gray-200 dark:border-gray-700">
                      <div className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                        {component.clusterInfo.instanceCount} instances ({component.clusterInfo.healthyCount} healthy)
                      </div>
                      <div className="flex gap-1 flex-wrap">
                        {component.clusterInfo.pods?.slice(0, 4).map((pod) => (
                          <div
                            key={pod.id}
                            className={`w-3 h-3 rounded-full border border-white dark:border-gray-800 ${
                              pod.health === 'healthy' ? 'bg-green-500' :
                              pod.health === 'degraded' ? 'bg-yellow-500' :
                              pod.health === 'down' ? 'bg-red-500' :
                              'bg-gray-500'
                            }`}
                            title={pod.name}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* HA info */}
                  {component.haInfo?.isHA && (
                    <div className="mb-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
                      <div className="text-xs font-semibold text-blue-700 dark:text-blue-300 mb-1">
                        HA Pair - VIP: {component.haInfo.vip}
                      </div>
                      <div className="flex gap-2 text-xs">
                        <span className={component.haInfo.activeInstance === 'primary' ? 'font-bold text-green-600' : 'text-gray-500'}>
                          Primary ✓
                        </span>
                        <span className={component.haInfo.activeInstance === 'standby' ? 'font-bold text-green-600' : 'text-gray-500'}>
                          Standby
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className="w-4 h-4 rounded-full shadow-md border-2 border-white dark:border-gray-800"
                      style={{ backgroundColor: getHealthColor(component.health) }}
                    />
                    <span className="text-xs text-gray-700 dark:text-gray-300 font-semibold">{component.layer}</span>
                  </div>
                  
                  <div className="text-xs text-[var(--foreground-secondary)] dark:text-gray-400 font-medium mb-1">{component.zone}</div>
                  
                  {/* Hostname */}
                  {component.hostname && (
                    <div className="text-xs text-gray-500 dark:text-gray-500 font-mono mb-1">
                      {component.hostname}
                    </div>
                  )}
                  
                  {/* IP Address */}
                  {component.ipAddress && (
                    <div className="text-xs text-gray-500 dark:text-gray-500 font-mono mb-1">
                      {component.ipAddress}
                    </div>
                  )}
                  
                  {/* Listener Port */}
                  {component.listenerPort && (
                    <div className="text-xs text-gray-500 dark:text-gray-500">
                      Port: {component.listenerPort}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Zoom controls - moved to bottom left to avoid overlap with legend */}
      <div className="absolute bottom-4 left-4 flex flex-col gap-2 bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-2 shadow-lg z-10">
        <button
          onClick={() => setZoom(prev => Math.min(2, prev * 1.2))}
          className="px-3 py-1.5 text-sm font-medium hover:bg-[var(--surface)] dark:hover:bg-gray-700 rounded transition-colors"
          title="Zoom in"
        >
          +
        </button>
        <div className="text-xs text-center text-[var(--text-secondary)] px-2 font-medium">
          {Math.round(zoom * 100)}%
        </div>
        <button
          onClick={() => setZoom(prev => Math.max(0.5, prev * 0.8))}
          className="px-3 py-1.5 text-sm font-medium hover:bg-[var(--surface)] dark:hover:bg-gray-700 rounded transition-colors"
          title="Zoom out"
        >
          −
        </button>
        <button
          onClick={() => {
            setZoom(0.75);
            setPan({ x: 50, y: 50 });
          }}
          className="px-3 py-1.5 text-xs font-medium hover:bg-[var(--surface)] dark:hover:bg-gray-700 rounded border-t border-[var(--border-color)] mt-1 transition-colors"
          title="Reset view"
        >
          Reset
        </button>
      </div>

      {/* Legend - positioned top right to avoid overlap */}
      <div className="absolute top-4 right-4 bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-3 shadow-lg z-10">
        <div className="text-xs font-semibold mb-2 text-[var(--text-secondary)]">Health Status</div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span>Healthy</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <span>Degraded</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span>Down</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gray-500" />
            <span>Unknown</span>
          </div>
        </div>
      </div>
    </div>
  );
}
