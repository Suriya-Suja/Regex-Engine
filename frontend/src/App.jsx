import React, { useState, useEffect } from 'react';
import ReactFlow, { 
  Background, Controls, useNodesState, useEdgesState, MarkerType,
  Handle, Position 
} from 'reactflow';
import 'reactflow/dist/style.css';
import axios from 'axios';
import { getLayoutedElements } from './layout';

const PortNode = ({ data }) => {
    const { label, isFinal, isStart, isActive } = data;
  
    // Style Logic
    const bgColor = isActive ? '#ff9800' : (isFinal ? '#10b981' : '#fff');
    const textColor = (isActive || isFinal) ? '#fff' : '#000';
    const borderColor = isActive ? '#ff9800' : (isStart ? '#646cff' : '#555');
    const borderWidth = isActive ? '4px' : (isStart ? '3px' : '2px');
    const glow = isActive ? '0 0 15px #ff9800' : '0 4px 6px rgba(0,0,0,0.3)';

    // Handle Style: Invisible but functional
    const handleStyle = { width: 1, height: 1, background: 'transparent', border: 'none' };
  
    return (
      <div style={{
        width: 50, height: 50, borderRadius: '50%',
        background: bgColor, color: textColor,
        border: `${borderWidth} solid ${borderColor}`,
        boxShadow: glow,
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        fontSize: '16px', fontWeight: 'bold',
        position: 'relative',
        transition: 'all 0.2s ease'
      }}>
        {/* INPUT PORT (Left) */}
        <Handle type="target" position={Position.Left} id="left" style={{ ...handleStyle, left: -5 }} />

        {/* OUTPUT PORT (Right) */}
        <Handle type="source" position={Position.Right} id="right" style={{ ...handleStyle, right: -5 }} />
        
        {label}
      </div>
    );
};

const nodeTypes = { portNode: PortNode };

const App = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [regex, setRegex] = useState('(a|b)*');
  const [testString, setTestString] = useState('aabb');
  const [trace, setTrace] = useState(null);       
  const [stepIndex, setStepIndex] = useState(-1); 
  const [isPlaying, setIsPlaying] = useState(false);
  const [graphBuilt, setGraphBuilt] = useState(false);

  // --- HELPER: Visual Reset ---
  const resetVisuals = () => {
    setNodes((nds) => nds.map(n => ({ 
        ...n, 
        data: { ...n.data, isActive: false } 
    })));
    setEdges((eds) => eds.map(e => ({
      ...e,
      style: { ...e.style, stroke: '#fff', strokeWidth: 2, opacity: 0.5, zIndex: 0 },
      markerEnd: { ...e.markerEnd, color: '#fff' }
    })));
  };

  // --- 2. BUILD GRAPH (Full Layout Calculation) ---
  const handleBuildGraph = async () => {
    try {
      resetVisuals();
      setTrace(null); setStepIndex(-1); setIsPlaying(false);

      const res = await axios.post('http://localhost:8080/api/regex/visualize', {
        regex: regex, testString: testString
      });

      // Nodes
      const backendNodes = res.data.nodes.map(n => ({
        id: n.id.toString(),
        type: 'portNode', 
        data: { label: n.label, isFinal: n.isFinal, isStart: n.isStart, isActive: false }, 
        position: { x: 0, y: 0 } 
      }));

      // Edges
      const backendEdges = res.data.edges.map(e => {
        const srcId = parseInt(e.source);
        const tgtId = parseInt(e.target);
        
        const isBackward = tgtId < srcId; 
        const isSelfLoop = srcId === tgtId;

        // Curve loops, Straighten flow
        let edgeType = 'smoothstep'; 
        if (isBackward || isSelfLoop) {
            edgeType = 'default'; 
        }

        return {
          id: e.id,
          source: e.source.toString(),
          target: e.target.toString(),
          label: e.label === null ? '' : e.label,
          type: edgeType, 
          sourceHandle: 'right', // Always exit Right
          targetHandle: 'left',  // Always enter Left
          animated: true,
          markerEnd: { type: MarkerType.ArrowClosed, width: 20, height: 20, color: '#fff' },
          style: { stroke: '#fff', strokeWidth: 2, opacity: 0.5 },
          labelStyle: { fill: '#fff', fontWeight: 700 },
          labelBgStyle: { fill: '#1a1a1a', fillOpacity: 0.8 },
          labelShowBg: e.label !== null, 
          zIndex: 0
        };
      });

      // Run Layout
      const layout = getLayoutedElements(backendNodes, backendEdges);
      setNodes(layout.nodes);
      setEdges(layout.edges);
      
      setTrace(res.data.trace);
      setGraphBuilt(true);

    } catch (err) {
      console.error(err);
      alert("Error connecting to backend");
    }
  };

  // --- 3. TEST INPUT (Update IDs but KEEP POSITIONS) ---
  const handleTestInput = async () => {
    if (!graphBuilt) return;
    try {
        resetVisuals();
        setTrace(null); setStepIndex(-1); setIsPlaying(false);

        const res = await axios.post('http://localhost:8080/api/regex/visualize', {
            regex: regex, testString: testString
        });

        // 1. Get New Data (With New IDs)
        const newNodesData = res.data.nodes;
        const newEdgesData = res.data.edges;

        // 2. Map New IDs to Old Positions (Preserve Layout)
        setNodes((currentNodes) => {
            return newNodesData.map((newNode, index) => {
                // Fallback: If graphs match size, reuse position of index i
                const oldPos = currentNodes[index] ? currentNodes[index].position : { x: 0, y: 0 };
                
                return {
                    id: newNode.id.toString(), // NEW ID
                    type: 'portNode',
                    data: { label: newNode.label, isFinal: newNode.isFinal, isStart: newNode.isStart, isActive: false },
                    position: oldPos // OLD POSITION
                };
            });
        });

        // 3. Update Edges with New IDs
        const newEdges = newEdgesData.map(e => {
            const srcId = parseInt(e.source);
            const tgtId = parseInt(e.target);
            const isBackward = tgtId < srcId; 
            const isSelfLoop = srcId === tgtId;
            let edgeType = 'smoothstep'; 
            if (isBackward || isSelfLoop) edgeType = 'default'; 

            return {
                id: e.id,
                source: e.source.toString(),
                target: e.target.toString(),
                label: e.label === null ? '' : e.label,
                type: edgeType, 
                sourceHandle: 'right', targetHandle: 'left',
                animated: true,
                markerEnd: { type: MarkerType.ArrowClosed, width: 20, height: 20, color: '#fff' },
                style: { stroke: '#fff', strokeWidth: 2, opacity: 0.5 },
                labelStyle: { fill: '#fff', fontWeight: 700 },
                labelBgStyle: { fill: '#1a1a1a', fillOpacity: 0.8 },
                labelShowBg: e.label !== null, 
                zIndex: 0
            };
        });
        setEdges(newEdges);

        // 4. Update Trace
        setTrace(res.data.trace);
        setStepIndex(0); 
        setIsPlaying(true);
    } catch (err) {
        console.error(err);
    }
  };

  // --- 4. HIGHLIGHTER ---
  useEffect(() => {
    if (!trace || !trace.steps || stepIndex === -1 || !trace.steps[stepIndex]) return;
    
    const currentStep = trace.steps[stepIndex];

    const activeIds = new Set(currentStep.activeStates.map(id => String(id)));

    // Update Nodes
    setNodes((nds) => nds.map((node) => ({
        ...node,
        data: { ...node.data, isActive: activeIds.has(String(node.id)) }
    })));

    // Update Edges
    setEdges((eds) => eds.map((edge) => {
        const isActive = activeIds.has(String(edge.source)) && activeIds.has(String(edge.target));
        return {
          ...edge,
          style: { 
            ...edge.style, 
            stroke: isActive ? '#ff9800' : '#fff', 
            strokeWidth: isActive ? 4 : 2,
            opacity: isActive ? 1 : 0.5,
            zIndex: isActive ? 999 : 0
          },
          markerEnd: { 
             type: MarkerType.ArrowClosed, 
             color: isActive ? '#ff9800' : '#fff' 
          }
        };
    }));
  }, [stepIndex, trace, setNodes, setEdges]);

  // --- 5. ANIMATION LOOP ---
  useEffect(() => {
    let timer;
    if (isPlaying && trace && stepIndex < trace.steps.length - 1) {
        timer = setTimeout(() => setStepIndex(prev => prev + 1), 800); 
    } else if (stepIndex >= trace?.steps?.length - 1) {
        setIsPlaying(false); 
    }
    return () => clearTimeout(timer);
  }, [isPlaying, stepIndex, trace]);

  const isFinished = trace && stepIndex === trace.steps.length - 1;
  const isMatch = trace && trace.isMatch;

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#222' }}>
       {/* CONTROLS */}
       <div className="controls-container" style={{ 
            position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)', 
            zIndex: 100, display: 'flex', gap: 10, background: 'rgba(0,0,0,0.8)', padding: 15, borderRadius: 12,
            boxShadow: '0 4px 15px rgba(0,0,0,0.5)', border: '1px solid #333'
       }}>
            <div style={{display:'flex', flexDirection:'column', gap: 5}}>
                <span style={{color:'#aaa', fontSize: 10, fontWeight:'bold'}}>REGEX</span>
                <input value={regex} onChange={e => setRegex(e.target.value)} style={{padding: 8, borderRadius: 5, border: 'none', background: '#333', color:'white', width: 120}}/>
            </div>

            <button onClick={handleBuildGraph} style={{height: 50, alignSelf:'flex-end', padding: '0 20px', borderRadius: 5, border: 'none', background: '#646cff', color: 'white', cursor: 'pointer', fontWeight: 'bold'}}>
                Build Graph
            </button>

            <div style={{width: 1, background:'#555', margin:'0 10px'}}></div>

            <div style={{display:'flex', flexDirection:'column', gap: 5}}>
                <span style={{color:'#aaa', fontSize: 10, fontWeight:'bold'}}>TEST STRING</span>
                <input value={testString} onChange={e => setTestString(e.target.value)} style={{padding: 8, borderRadius: 5, border: 'none', background: '#333', color:'white', width: 120}}/>
            </div>

            <button onClick={handleTestInput} disabled={!graphBuilt} style={{height: 50, alignSelf:'flex-end', padding: '0 20px', borderRadius: 5, border: 'none', background: graphBuilt ? '#ff9800' : '#555', color: 'white', cursor: graphBuilt ? 'pointer' : 'not-allowed', fontWeight: 'bold'}}>
                Test Input
            </button>

            <button onClick={resetVisuals} disabled={!trace} style={{height: 50, alignSelf:'flex-end', padding: '0 15px', borderRadius: 5, border: '1px solid #555', background: 'transparent', color: '#aaa', cursor: 'pointer'}}>
                Clear
            </button>
            
            {/* STATUS BADGE */}
            {trace && stepIndex >= 0 && (
                <div style={{ display: 'flex', alignItems: 'center', marginLeft: 15 }}>
                    {isFinished ? (
                         <span style={{ 
                             background: isMatch ? '#10b981' : '#e53935', 
                             color: 'white', padding: '10px 20px', borderRadius: 6, fontWeight: 'bold', fontSize: 14,
                             boxShadow: '0 0 10px rgba(0,0,0,0.5)'
                         }}>
                             {isMatch ? "✅ MATCH" : "❌ NO MATCH"}
                         </span>
                    ) : (
                        <div style={{display:'flex', flexDirection:'column', alignItems:'center'}}>
                            <span style={{color:'#aaa', fontSize:10}}>READING</span>
                            <span style={{ background: '#ff9800', color: 'black', padding: '5px 12px', borderRadius: 4, fontWeight:'bold', fontSize: 18 }}>
                                {trace.steps[stepIndex].inputChar === "START" ? "Start" : trace.steps[stepIndex].inputChar}
                            </span>
                        </div>
                    )}
                </div>
            )}
       </div>

      <ReactFlow 
        nodes={nodes} edges={edges}
        onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes} 
        fitView minZoom={0.1}
      >
        <Background color="#111" gap={20} />
        <Controls />
      </ReactFlow>
    </div>
  );
};
export default App;