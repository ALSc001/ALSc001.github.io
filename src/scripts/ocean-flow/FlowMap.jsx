import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Handle,
  Position,
  MarkerType,
  useReactFlow,
} from '@xyflow/react';
import { steps, modules } from '../../data/oceanscope-guide';
export const branches = [
  { id: 'experiments', from: 0, mapLabel: ['导入 VDB', 'Import VDB'] },
  { id: 'waves', from: 1 },
  { id: 'slice', from: 2 },
  { id: 'guide', from: 7 },
];
const sides = { l: Position.Left, r: Position.Right, t: Position.Top, b: Position.Bottom };
const Tile = memo(function Tile({ data }) {
  return (
    <>
      <div className={'os-node ' + (data.active ? 'is-active ' : '') + (data.branch ? 'is-branch' : '')}>
        <small>{data.number}</small>
        <strong>{data.label}</strong>
      </div>
      {Object.entries(sides).flatMap(([k, position]) =>
        ['source', 'target'].map((type) => (
          <Handle key={type + k} id={type + k} type={type} position={position} isConnectable={false} />
        ))
      )}
    </>
  );
});
const nodeTypes = { caseNode: Tile };
const boardWide = [
  [0, 1], [1, 1], [2, 1],
  [2, 2], [1, 2], [0, 2],
  [0, 3], [1, 3],
  [0, 0], [1, 0], [2, 0], [2, 3],
];
const boardNarrow = [
  [0, 1],
  [1, 1],
  [1, 2],
  [0, 3],
  [0, 4],
  [1, 4],
  [1, 5],
  [0, 5],
  [0, 0],
  [1, 0],
  [0, 2],
  [0, 6],
];

const scopeMap = {
  names: steps.map(s => s.name),
  branches: branches.map(b => ({ ...b, mapLabel: b.mapLabel ?? modules.find(m => m.key === b.id).title })),
  label: ['测量流程', 'Measurement steps'],
  description: ['第 0 至 7 步与四个工具分支', 'Steps 0 to 7 and four workspace branches'],
};
function Graph({ lang, selected, onChoose, definition = scopeMap }) {
  const cn = lang === 'zh',
    tr = (a, b) => (cn ? a : b),
    idx = cn ? 0 : 1;
  const wrapper = useRef(null),
    [narrow, setNarrow] = useState(() => window.matchMedia('(max-width:469px)').matches);
  const [focus, setFocus] = useState(false),
    [ready, setReady] = useState(false),
    rf = useReactFlow();
  const branchList = definition.branches;
  const geometry = (narrow ? definition.narrow : definition.wide) ?? (narrow ? boardNarrow : boardWide);
  const { nodes, edges } = useMemo(() => {
    const ids = [...definition.names.map((_, i) => String(i)), ...branchList.map(b => b.id)];
    const nodes = ids.map((id, i) => {
      const branch = i >= definition.names.length,
        label = branch
          ? branchList[i - definition.names.length].mapLabel[idx]
          : definition.names[i][idx];
      return {
        id,
        type: 'caseNode',
        position: { x: geometry[i][0] * (narrow ? 166 : 184), y: geometry[i][1] * (narrow ? 62 : 100) },
        ariaLabel: (branch ? tr('分支', 'Branch') : tr('步骤 ', 'Step ') + i) + ' · ' + label,
        data: { branch, number: branch ? '↗' : String(i).padStart(2, '0'), label, active: selected === id },
      };
    });
    const edges = [];
    function connect(from, to, start, end, branch = false) {
      edges.push({
        id: from + '-' + to,
        source: String(from),
        target: String(to),
        sourceHandle: 'source' + start,
        targetHandle: 'target' + end,
        type: 'smoothstep',
        pathOptions: { borderRadius: 5, offset: 8 },
        style: {
          stroke: branch ? '#7a8393' : '#4c55bd',
          strokeWidth: 1.7,
          strokeDasharray: branch ? '4 3' : undefined,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: branch ? '#7a8393' : '#4c55bd',
          width: 12,
          height: 12,
        },
      });
    }
    const ports = (narrow ? definition.narrowPorts : definition.widePorts) ?? (narrow
      ? ['rl', 'bt', 'br', 'bt', 'rl', 'bt', 'lr']
      : ['rl', 'rl', 'bt', 'lr', 'lr', 'bt', 'rl']);
    ports.forEach(([start, end], i) => connect(i, i + 1, start, end));
    branchList.forEach((br, i) => {
      const [s, t] = (narrow ? ['tb', 'tb', 'lr', 'bt'] : ['tb', 'tb', 'tb', 'rl'])[i];
      connect(br.from, br.id, s, t, true);
    });
    return { nodes, edges };
  }, [selected, idx, narrow, geometry, definition, branchList]);
  useEffect(() => {
    const observer = new ResizeObserver((entries) => setNarrow(entries[0].contentRect.width < 470));
    observer.observe(wrapper.current);
    return () => observer.disconnect();
  }, []);
  const view = useCallback(
    (mode, animate = false) => {
      if (!ready) return;
      const duration = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 180 : 0;
      const { width, height } = wrapper.current.getBoundingClientRect();
      const targets = mode ? nodes.filter((node) => node.id === selected) : nodes;
      const xs = targets.map((node) => node.position.x),
        ys = targets.map((node) => node.position.y);
      const left = Math.min(...xs),
        top = Math.min(...ys);
      const w = Math.max(...xs) - left + 145,
        h = Math.max(...ys) - top + 48;
      const zoom = mode ? 1.25 : Math.min(narrow ? 1.15 : 1.45, (width - 24) / w, (height - 24) / h);
      rf.setViewport(
        { zoom, x: (width - w * zoom) / 2 - left * zoom, y: (height - h * zoom) / 2 - top * zoom },
        { duration }
      );
    },
    [rf, ready, selected, nodes]
  );
  useEffect(() => {
    view(focus);
  }, [view, focus, narrow]);
  useEffect(() => {
    if (!ready) return;
    const observer = new ResizeObserver(() => view(focus));
    observer.observe(wrapper.current);
    return () => observer.disconnect();
  }, [view, focus, ready]);
  return (
    <div className="os-graph">
      <div className="os-mapbar">
        <span>{tr('流程地图', 'Workflow map')}</span>
        <div>
          <button
            type="button"
            aria-pressed={!focus}
            onClick={() => {
              setFocus(false);
              view(false, true);
            }}
          >
            {tr('看全图', 'Whole map')}
          </button>
          <button
            type="button"
            aria-pressed={focus}
            onClick={() => {
              setFocus(true);
              view(true, true);
            }}
          >
            {tr('聚焦节点', 'Focus node')}
          </button>
          <button
            type="button"
            aria-label={tr('缩小地图', 'Zoom out')}
            onClick={() => rf.zoomOut({ duration: 120 })}
          >
            −
          </button>
          <button
            type="button"
            aria-label={tr('放大地图', 'Zoom in')}
            onClick={() => rf.zoomIn({ duration: 120 })}
          >
            ＋
          </button>
        </div>
      </div>
      <div className={'os-board ' + (narrow ? 'narrow' : '')} ref={wrapper}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodeClick={(_, node) => onChoose(node.id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              const id = e.target.closest('.react-flow__node')?.dataset.id;
              if (id) {
                e.preventDefault();
                onChoose(id);
              }
            }
          }}
          minZoom={0.15}
          maxZoom={2.5}
          nodesDraggable={false}
          nodesConnectable={false}
          edgesFocusable={false}
          elementsSelectable={false}
          nodesFocusable={true}
          panOnDrag={true}
          zoomOnPinch={true}
          zoomOnScroll={false}
          zoomOnDoubleClick={false}
          preventScrolling={false}
          onInit={() => setReady(true)}
          aria-label={definition.description[idx]}
        >
          <Background gap={18} size={1} color="#d5d9e4" />
        </ReactFlow>
      </div>
      <div className="os-legend">
        <span>
          <i />
          {definition.label[idx]}
        </span>
        {branchList.length > 0 && <span>
          <i />
          {tr('工具分支', 'Workspace branches')}
        </span>}
      </div>
    </div>
  );
}
export default function FlowMap(props) {
  return (
    <ReactFlowProvider>
      <Graph {...props} />
    </ReactFlowProvider>
  );
}
