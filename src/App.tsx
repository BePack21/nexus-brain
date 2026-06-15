import { useState, useCallback } from 'react'
import NetworkGraph from './components/NetworkGraph'
import Sidebar from './components/Sidebar'
import type { NodeObject } from './types'

export default function App() {
  const [selectedNode, setSelectedNode] = useState<NodeObject | null>(null)

  const handleNodeClick = useCallback((node: NodeObject) => {
    setSelectedNode(node)
  }, [])

  const handleClose = useCallback(() => {
    setSelectedNode(null)
  }, [])

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden', background: '#090C14' }}>

      {/* Floating header */}
      <div className="glass" style={{
        position: 'absolute', top: 20, left: 20, zIndex: 10,
        padding: '10px 18px', borderRadius: 12,
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <div style={{
          width: 28, height: 28, borderRadius: '50%',
          background: 'linear-gradient(135deg, #4F8EF7, #2D5FD4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 13, fontWeight: 600, color: '#fff', flexShrink: 0,
        }}>N</div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#E8EDF7', letterSpacing: '0.02em' }}>Project Nexus</div>
          <div style={{ fontSize: 11, color: '#5B7AB0', letterSpacing: '0.05em', fontFamily: 'JetBrains Mono, monospace' }}>Context Brain Layer</div>
        </div>
      </div>

      {/* Legend */}
      <div className="glass" style={{
        position: 'absolute', bottom: 20, left: 20, zIndex: 10,
        padding: '12px 16px', borderRadius: 10,
      }}>
        {[
          { color: '#FFFFFF', label: 'University Hub' },
          { color: '#4F8EF7', label: 'CS Dept' },
          { color: '#34D399', label: 'Biosciences' },
          { color: '#F59E0B', label: 'Engineering' },
          { color: '#C084FC', label: 'Social Sciences' },
        ].map(({ color, label }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 5 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: color, flexShrink: 0 }} />
            <span style={{ fontSize: 11, color: '#8BA3C7', fontFamily: 'JetBrains Mono, monospace' }}>{label}</span>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="glass" style={{
        position: 'absolute', top: 20, right: selectedNode ? 356 : 20, zIndex: 10,
        padding: '8px 16px', borderRadius: 8, transition: 'right 0.3s ease',
        display: 'flex', gap: 16,
      }}>
        {[
          { val: '40', label: 'nodes' },
          { val: '54', label: 'links' },
          { val: '5', label: 'groups' },
        ].map(({ val, label }) => (
          <div key={label} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: '#4F8EF7' }}>{val}</div>
            <div style={{ fontSize: 10, color: '#5B7AB0', fontFamily: 'JetBrains Mono, monospace' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Graph canvas */}
      <NetworkGraph onNodeClick={handleNodeClick} selectedNode={selectedNode} />

      {/* Sidebar */}
      {selectedNode && <Sidebar node={selectedNode} onClose={handleClose} />}
    </div>
  )
}
