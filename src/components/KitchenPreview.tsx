import type { WallConfig } from '@/types/kitchen';

interface KitchenPreviewProps {
  walls: WallConfig[];
  previewScale: number;
  endCondition: 'open-both' | 'open-left' | 'open-right' | 'wall-to-wall';
}

export function KitchenPreview({ walls, previewScale, endCondition }: KitchenPreviewProps) {
  const scale = previewScale;
  const wallThickness = 4;
  const cabinetDepth = 36;
  const counterHeight = 2;
  
  // Calculate total width and height
  const wallGaps = walls.length > 1 
    ? walls.slice(0, -1).reduce((sum, wall) => sum + (wall.connected ? 20 : 80), 0)
    : 0;
  const totalWidth = walls.reduce((sum, wall) => sum + wall.width * scale, 0) + wallGaps + 120;
  const maxHeight = Math.max(...walls.map(w => w.height * scale), 200) + 100;
  
  const hasLeftWall = endCondition === 'wall-to-wall' || endCondition === 'open-right';
  const hasRightWall = endCondition === 'wall-to-wall' || endCondition === 'open-left';
  
  let currentX = 40 + (hasLeftWall ? wallThickness : 0);
  
  return (
    <div className="relative w-full overflow-auto bg-slate-100 p-6">
      <svg 
        id="kitchen-preview-svg" 
        width={totalWidth + 80} 
        height={maxHeight + 80} 
        viewBox={`0 0 ${totalWidth + 80} ${maxHeight + 80}`}
        className="mx-auto"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Grid Pattern */}
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e2e8f0" strokeWidth="0.5" />
          </pattern>
          
          {/* Cabinet Pattern */}
          <pattern id="cabinet" width="4" height="4" patternUnits="userSpaceOnUse">
            <rect width="4" height="4" fill="#f1f5f9" />
            <path d="M0 4L4 0" stroke="#cbd5e1" strokeWidth="0.5" />
          </pattern>
          
          {/* Granite Pattern */}
          <pattern id="granite" width="8" height="8" patternUnits="userSpaceOnUse">
            <rect width="8" height="8" fill="#e2e8f0" />
            <circle cx="2" cy="2" r="1" fill="#94a3b8" opacity="0.3" />
            <circle cx="6" cy="6" r="1.5" fill="#64748b" opacity="0.2" />
          </pattern>
          
          {/* Arrow Markers */}
          <marker id="arrowLeft" markerWidth="10" markerHeight="10" refX="0" refY="3" orient="auto" markerUnits="strokeWidth">
            <path d="M9,0 L0,3 L9,6" fill="#64748b" />
          </marker>
          <marker id="arrowRight" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L9,3 L0,6" fill="#64748b" />
          </marker>
          <marker id="arrowUp" markerWidth="10" markerHeight="10" refX="3" refY="0" orient="auto" markerUnits="strokeWidth">
            <path d="M0,9 L3,0 L6,9" fill="#64748b" />
          </marker>
          <marker id="arrowDown" markerWidth="10" markerHeight="10" refX="3" refY="9" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L3,9 L6,0" fill="#64748b" />
          </marker>
        </defs>
        
        {/* Background Grid */}
        <rect width={totalWidth + 80} height={maxHeight + 80} fill="url(#grid)" />
        
        {/* Scale Indicator */}
        <g transform={`translate(${totalWidth + 20}, ${maxHeight / 2 - 60})`}>
          <rect x="0" y="0" width="35" height="120" fill="white" stroke="#cbd5e1" strokeWidth="1" rx="4" />
          <line x1="20" y1="15" x2="20" y2="85" stroke="#334155" strokeWidth="2" />
          <line x1="16" y1="15" x2="24" y2="15" stroke="#334155" strokeWidth="1" />
          <line x1="16" y1="85" x2="24" y2="85" stroke="#334155" strokeWidth="1" />
          <text 
            x="12" 
            y="55" 
            textAnchor="middle" 
            className="text-[9px] fill-slate-600 font-medium"
            transform="rotate(-90, 12, 55)"
          >
            1" = {scale.toFixed(1)}px
          </text>
          <text x="28" y="52" textAnchor="middle" className="text-[8px] fill-slate-500">
            24"
          </text>
        </g>
        
        {/* Render Walls */}
        {walls.map((wall, wallIndex) => {
          const wallWidth = wall.width * scale;
          const wallHeight = wall.height * scale;
          const wallX = currentX;
          const wallY = 60;
          
          // Calculate positions
          const getDistanceValue = (val: number | 'c' | string): number => {
            if (val === 'c') return wallWidth / 2 / scale;
            if (typeof val === 'string') return parseFloat(val) || 0;
            return val;
          };
          
          const getPositionValue = (val: number | 'c' | 'w' | string, itemWidth: number): number => {
            if (val === 'c') return wallWidth / 2 / scale;
            if (val === 'w') return itemWidth / 2;
            if (typeof val === 'string') return parseFloat(val) || 0;
            return val;
          };
          
          // Calculate window center position
          const windowCenter = wall.window.fromWall === 'left' 
            ? getDistanceValue(wall.window.distance) * scale
            : wallWidth - getDistanceValue(wall.window.distance) * scale;
          
          const windowLeft = windowCenter - (wall.window.width * scale) / 2;
          
          // Calculate sink position - if 'w', place at window center
          let sinkCenter: number;
          if (wall.sink.position === 'w') {
            sinkCenter = windowCenter;
          } else {
            const sinkCenterValue = getPositionValue(wall.sink.position, wall.sink.width);
            sinkCenter = wall.sink.fromWall === 'left'
              ? sinkCenterValue * scale
              : wallWidth - sinkCenterValue * scale;
          }
          const sinkLeft = sinkCenter - (wall.sink.width * scale) / 2;
          
          const stoveCenterValue = getPositionValue(wall.stove.position, wall.stove.width);
          const stoveCenter = wall.stove.fromWall === 'left'
            ? stoveCenterValue * scale
            : wallWidth - stoveCenterValue * scale;
          const stoveLeft = stoveCenter - (wall.stove.width * scale) / 2;
          
          const fridgeCenterValue = getPositionValue(wall.fridge.position, wall.fridge.width);
          const fridgeCenter = wall.fridge.fromWall === 'left'
            ? fridgeCenterValue * scale
            : wallWidth - fridgeCenterValue * scale;
          const fridgeLeft = fridgeCenter - (wall.fridge.width * scale) / 2;
          
          const isLastWall = wallIndex === walls.length - 1;
          const isFirstWall = wallIndex === 0;
          
          const g = (
            <g key={wall.id} transform={`translate(${wallX}, ${wallY})`}>
              {/* Wall Structure */}
              <rect 
                x={isFirstWall && hasLeftWall ? -wallThickness : 0}
                y={-wallThickness}
                width={wallWidth + (isFirstWall && hasLeftWall ? wallThickness : 0) + (isLastWall && hasRightWall ? wallThickness : 0)}
                height={wallHeight + wallThickness}
                fill="#e2e8f0"
                stroke="#94a3b8"
                strokeWidth="1"
              />
              
              {/* Interior Wall */}
              <rect 
                x="0"
                y="0"
                width={wallWidth}
                height={wallHeight}
                fill="#f8fafc"
                stroke="#cbd5e1"
                strokeWidth="1"
              />
              
              {/* Left End Wall */}
              {isFirstWall && hasLeftWall && (
                <rect 
                  x={-wallThickness}
                  y={-wallThickness}
                  width={wallThickness}
                  height={wallHeight + wallThickness}
                  fill="#e2e8f0"
                  stroke="#94a3b8"
                  strokeWidth="1"
                />
              )}
              
              {/* Right End Wall */}
              {isLastWall && hasRightWall && (
                <rect 
                  x={wallWidth}
                  y={-wallThickness}
                  width={wallThickness}
                  height={wallHeight + wallThickness}
                  fill="#e2e8f0"
                  stroke="#94a3b8"
                  strokeWidth="1"
                />
              )}
              
              {/* Wall Width Dimension */}
              <line x1="0" y1={-wallThickness - 15} x2={wallWidth / 2 - 25} y2={-wallThickness - 15} stroke="#64748b" strokeWidth="1" />
              <line x1={wallWidth / 2 + 25} y1={-wallThickness - 15} x2={wallWidth} y2={-wallThickness - 15} stroke="#64748b" strokeWidth="1" />
              <line x1="5" y1={-wallThickness - 15} x2="0" y2={-wallThickness - 15} stroke="#64748b" strokeWidth="1" markerStart="url(#arrowLeft)" />
              <line x1={wallWidth - 5} y1={-wallThickness - 15} x2={wallWidth} y2={-wallThickness - 15} stroke="#64748b" strokeWidth="1" markerEnd="url(#arrowRight)" />
              <text x={wallWidth / 2} y={-wallThickness - 18} textAnchor="middle" className="text-sm fill-slate-600 font-medium" style={{ fontSize: '12px' }}>
                {wall.width}"
              </text>
              
              {/* Cabinets */}
              <rect 
                x="0"
                y={wallHeight - cabinetDepth}
                width={wallWidth}
                height={cabinetDepth}
                fill="url(#cabinet)"
                stroke="#94a3b8"
                strokeWidth="1"
                rx="2"
              />
              
              {/* Countertop */}
              <rect 
                x="-2"
                y={wallHeight - cabinetDepth - counterHeight}
                width={wallWidth + 4}
                height={counterHeight + 2}
                fill="url(#granite)"
                stroke="#64748b"
                strokeWidth="1"
                rx="1"
              />
              
              {/* Backsplash */}
              <rect 
                x="0"
                y={wallHeight - cabinetDepth - 22}
                width={wallWidth}
                height={22}
                fill="#f8fafc"
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              
              {/* Window */}
              {wall.window.enabled && (
                <g transform={`translate(${windowLeft}, 45)`}>
                  <rect 
                    x="0"
                    y="0"
                    width={wall.window.width * scale}
                    height={wall.window.height * scale}
                    fill="#bfdbfe"
                    stroke="#3b82f6"
                    strokeWidth="3"
                    rx="2"
                  />
                  <line x1={wall.window.width * scale / 2} y1="3" x2={wall.window.width * scale / 2} y2={wall.window.height * scale - 3} stroke="#3b82f6" strokeWidth="2" />
                  <line x1="3" y1={wall.window.height * scale / 2} x2={wall.window.width * scale - 3} y2={wall.window.height * scale / 2} stroke="#3b82f6" strokeWidth="2" />
                  <path d={`M 5 5 L ${wall.window.width * scale - 10} 5 L 5 ${wall.window.height * scale - 10} Z`} fill="white" opacity="0.3" />
                  <text x={wall.window.width * scale / 2} y={wall.window.height * scale + 15} textAnchor="middle" className="text-xs fill-blue-600 font-medium">
                    Window
                  </text>
                  <text x={wall.window.width * scale / 2} y={wall.window.height * scale + 28} textAnchor="middle" className="text-[10px] fill-slate-500">
                    {wall.window.width}" × {wall.window.height}"
                  </text>
                </g>
              )}
              
              {/* Sink */}
              {wall.sink.enabled && (
                <g transform={`translate(${sinkLeft}, ${wallHeight - cabinetDepth})`}>
                  <rect 
                    x="0"
                    y="0"
                    width={wall.sink.width * scale}
                    height={cabinetDepth}
                    fill="#e2e8f0"
                    stroke="#64748b"
                    strokeWidth="1"
                  />
                  <ellipse cx={wall.sink.width * scale / 2} cy="3" rx={wall.sink.width * scale / 2 - 4} ry="8" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
                  <path d={`M ${wall.sink.width * scale / 2} -15 Q ${wall.sink.width * scale / 2} -25 ${wall.sink.width * scale / 2 + 5} -20`} fill="none" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
                  <circle cx={wall.sink.width * scale / 2 + 5} cy="-20" r="3" fill="#94a3b8" />
                  <text x={wall.sink.width * scale / 2} y="28" textAnchor="middle" className="text-[11px] fill-slate-700 font-bold">
                    {wall.sink.width}"
                  </text>
                </g>
              )}
              
              {/* Dishwasher */}
              {wall.dishwasher.enabled && wall.sink.enabled && (
                <g transform={`translate(${wall.dishwasher.position === 'left' ? sinkLeft - 24 * scale : sinkLeft + wall.sink.width * scale}, ${wallHeight - cabinetDepth})`}>
                  <rect 
                    x="0"
                    y="0"
                    width={24 * scale}
                    height={cabinetDepth}
                    fill="#f1f5f9"
                    stroke="#8b5cf6"
                    strokeWidth="2"
                  />
                  <rect x="4" y="4" width={24 * scale - 8} height="3" fill="#8b5cf6" rx="1" />
                  <text x={12 * scale} y="28" textAnchor="middle" className="text-[11px] fill-purple-700 font-bold">
                    24"
                  </text>
                </g>
              )}
              
              {/* Stove */}
              {wall.stove.enabled && (
                <g transform={`translate(${stoveLeft}, ${wallHeight - cabinetDepth})`}>
                  <rect 
                    x="0"
                    y="0"
                    width={wall.stove.width * scale}
                    height={cabinetDepth}
                    fill="#1e293b"
                    stroke="#334155"
                    strokeWidth="1"
                    rx="2"
                  />
                  <ellipse cx={wall.stove.width * scale / 4} cy="10" rx="8" ry="6" fill="#334155" stroke="#475569" />
                  <ellipse cx={wall.stove.width * scale * 3 / 4} cy="10" rx="8" ry="6" fill="#334155" stroke="#475569" />
                  <ellipse cx={wall.stove.width * scale / 4} cy="24" rx="8" ry="6" fill="#334155" stroke="#475569" />
                  <ellipse cx={wall.stove.width * scale * 3 / 4} cy="24" rx="8" ry="6" fill="#334155" stroke="#475569" />
                  <rect x="4" y="32" width={wall.stove.width * scale - 8} height="3" fill="#94a3b8" rx="1" />
                  <text x={wall.stove.width * scale / 2} y="28" textAnchor="middle" className="text-[11px] fill-white font-bold">
                    {wall.stove.width}"
                  </text>
                </g>
              )}
              
              {/* Fridge */}
              {wall.fridge.enabled && (
                <g transform={`translate(${fridgeLeft}, ${wallHeight - wall.fridge.height * scale})`}>
                  {/* Fridge Body */}
                  <rect 
                    x="0"
                    y="0"
                    width={wall.fridge.width * scale}
                    height={wall.fridge.height * scale}
                    fill="#f8fafc"
                    stroke="#64748b"
                    strokeWidth="2"
                    rx="2"
                  />
                  {/* Fridge Door Line */}
                  <line x1={wall.fridge.width * scale / 2} y1="5" x2={wall.fridge.width * scale / 2} y2={wall.fridge.height * scale - 5} stroke="#cbd5e1" strokeWidth="1" />
                  {/* Handles */}
                  <rect x={wall.fridge.width * scale / 2 - 3} y="20" width="2" height="25" fill="#94a3b8" rx="1" />
                  <rect x={wall.fridge.width * scale / 2 + 1} y="20" width="2" height="25" fill="#94a3b8" rx="1" />
                  {/* Label */}
                  <text x={wall.fridge.width * scale / 2} y={wall.fridge.height * scale + 18} textAnchor="middle" className="text-[11px] fill-slate-700 font-bold">
                    Fridge {wall.fridge.width}"
                  </text>
                </g>
              )}
              
              {/* Wall Label */}
              <text x={wallWidth / 2} y={wallHeight + 50} textAnchor="middle" className="text-sm fill-slate-600 font-bold">
                Wall {wallIndex + 1}
              </text>
              
              {/* Connection Status Indicator */}
              {wallIndex < walls.length - 1 && (
                <g transform={`translate(${wallWidth + 10}, ${wallHeight - cabinetDepth + 10})`}>
                  {walls[wallIndex + 1]?.connected ? (
                    <>
                      {/* Connected - solid green line with link icon */}
                      <line x1="0" y1="0" x2="0" y2={cabinetDepth - 20} stroke="#22c55e" strokeWidth="3" />
                      <circle cx="0" cy={cabinetDepth / 2 - 5} r="8" fill="#22c55e" stroke="white" strokeWidth="2" />
                      <text x="0" y={cabinetDepth / 2 - 4} textAnchor="middle" className="text-[9px] fill-white font-bold">C</text>
                      <text x="0" y={cabinetDepth + 5} textAnchor="middle" className="text-[9px] fill-green-600 font-medium">Connected</text>
                    </>
                  ) : (
                    <>
                      {/* Separate - dashed red line with break icon */}
                      <line x1="0" y1="0" x2="0" y2={cabinetDepth - 20} stroke="#ef4444" strokeWidth="3" strokeDasharray="5 3" />
                      <circle cx="0" cy={cabinetDepth / 2 - 5} r="8" fill="#ef4444" stroke="white" strokeWidth="2" />
                      <text x="0" y={cabinetDepth / 2 - 4} textAnchor="middle" className="text-[9px] fill-white font-bold">S</text>
                      <text x="0" y={cabinetDepth + 5} textAnchor="middle" className="text-[9px] fill-red-500 font-medium">Separate</text>
                    </>
                  )}
                </g>
              )}
            </g>
          );
          
          // Add gap between walls - larger gap if next wall is not connected
          const nextWall = walls[wallIndex + 1];
          const gap = nextWall ? (nextWall.connected ? 20 : 80) : 0;
          currentX += wallWidth + gap;
          return g;
        })}
      </svg>
    </div>
  );
}
