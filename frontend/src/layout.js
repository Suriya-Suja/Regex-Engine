import dagre from 'dagre';

const nodeWidth = 50;
const nodeHeight = 50;

export const getLayoutedElements = (nodes, edges) => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  dagreGraph.setGraph({ 
    rankdir: 'LR', 
    align: 'DL',
    nodesep: 80,  // Vertical gap between parallel paths
    ranksep: 100  // Horizontal gap between states
  });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const n = dagreGraph.node(node.id);
    return {
      ...node,
      targetPosition: 'left',
      sourcePosition: 'right',
      position: {
        x: n.x - nodeWidth / 2,
        y: n.y - nodeHeight / 2,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
};