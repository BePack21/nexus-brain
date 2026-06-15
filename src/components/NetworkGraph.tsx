import { useRef, useCallback, useEffect, useState } from 'react'
import ForceGraph2D from 'react-force-graph-2d'
import graphData from '../data/data.json'
import type { NodeObject } from '../types'

const GROUP_COLORS: Record<number, string> = {
  0: '#FFFFFF',
  1: '#4F8EF7',
  2: '#34D399',
  3: '#F59E0B',
  4: '#C084FC',
}

interface Props {
  onNodeClick: (node: NodeObject) => void
  selectedNode: NodeObject | null
}

export default function NetworkGraph({ onNodeClick, selectedNode }: Props) {
  const fgRef = useRef<any>(null)
  const [dims, setDims] = useState({ w: window.innerWidth, h: window.innerHeight })
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  useEffect(() => {
    const handleResize = () => setDims({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Tune d3-force physics after mount
  useEffect(() => {
    const fg = fgRef.current
    if (!fg) return
    fg.d3Force('link').distance((link: any) => {
      const src = link.source as NodeObject
      const tgt = link.target as NodeObject
      if (src.val > 30 || tgt.val > 30) return 190
      if (src.val > 18 || tgt.val > 18) return 140
      return 90
    })
    fg.d3Force('charge').strength(-350)
  }, [])

  const handleNodeClick = useCallback((node: any) => {
    onNodeClick(node as NodeObject)
    fgRef.current?.centerAt(node.x, node.y, 600)
    fgRef.current?.zoom(2.4, 600)
  }, [onNodeClick])

  const handleNodeHover = useCallback((node: any) => {
    setHoveredId(node ? node.id : null)
    document.body.style.cursor = node ? 'pointer' : 'default'
  }, [])

  const handleReset = useCallback(() => {
    fgRef.current?.zoomToFit(600, 60)
  }, [])

  const drawNode = useCallback((node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const { x, y, val, group, name, id } = node
    const r = Math.sqrt(val) * 2.8
    const color = GROUP_COLORS[group as number] ?? '#888'
    const isSelected = selectedNode?.id === id
    const isHovered = hoveredId === id

    // Outer glow
    if (isSelected || isHovered) {
      const grad = ctx.createRadialGradient(x, y, r * 0.5, x, y, r + 12)
      grad.addColorStop(0, `${color}44`)
      grad.addColorStop(1, `${color}00`)
      ctx.beginPath()
      ctx.arc(x, y, r + 12, 0, 2 * Math.PI)
      ctx.fillStyle = grad
      ctx.fill()
    }

    // Selection ring
    if (isSelected) {
      ctx.beginPath()
      ctx.arc(x, y, r + 4, 0, 2 * Math.PI)
      ctx.strokeStyle = color
      ctx.lineWidth = 1.5 / globalScale
      ctx.stroke()
    }

    // Main circle
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 2 * Math.PI)
    ctx.fillStyle = isSelected ? color : `${color}CC`
    ctx.fill()

    // Inner dot for large nodes
    if (val > 15) {
      ctx.beginPath()
      ctx.arc(x, y, r * 0.32, 0, 2 * Math.PI)
      ctx.fillStyle = 'rgba(9,12,20,0.55)'
      ctx.fill()
    }

    // Label — always visible for large nodes, scaled for others
    const shouldShowLabel = globalScale > 0.45 || val > 18
    if (shouldShowLabel) {
      const fontSize = Math.max(9, Math.min(12, (val * 0.55 + 5) / Math.max(globalScale, 0.5)))
      ctx.font = `500 ${fontSize}px 'Space Grotesk', sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'

      const label = name.length > 20 ? name.slice(0, 18) + '…' : name
      const tw = ctx.measureText(label).width
      const pad = 3
      const lx = x - tw / 2 - pad
      const ly = y + r + 3
      const lw = tw + pad * 2
      const lh = fontSize + 4

      // Label pill background
      ctx.fillStyle = 'rgba(9, 12, 20, 0.72)'
      ctx.beginPath()
      if (ctx.roundRect) {
        ctx.roundRect(lx, ly, lw, lh, 3)
      } else {
        ctx.rect(lx, ly, lw, lh)
      }
      ctx.fill()

      ctx.fillStyle = isSelected ? '#ffffff' : isHovered ? '#D8E8FF' : '#8BA3C7'
      ctx.fillText(label, x, ly + 2)
    }
  }, [selectedNode, hoveredId])

  return (
    <>
      <ForceGraph2D
        ref={fgRef}
        width={dims.w}
        height={dims.h}
        graphData={graphData as any}
        nodeCanvasObject={drawNode}
        nodeCanvasObjectMode={() => 'replace'}
        onNodeClick={handleNodeClick}
        onNodeHover={handleNodeHover}
        linkColor={() => 'rgba(78, 142, 247, 0.16)'}
        linkWidth={1}
        linkDirectionalParticles={2}
        linkDirectionalParticleWidth={1.5}
        linkDirectionalParticleColor={() => 'rgba(79, 142, 247, 0.55)'}
        backgroundColor="#090C14"
        cooldownTicks={140}
        onEngineStop={() => fgRef.current?.zoomToFit(500, 80)}
      />

      {/* Reset camera */}
      <button
        onClick={handleReset}
        style={{
          position: 'absolute', bottom: 20, right: 20, zIndex: 10,
          background: 'rgba(15,19,32,0.9)',
          border: '1px solid rgba(78,142,247,0.2)',
          color: '#4F8EF7', borderRadius: 8, padding: '8px 14px',
          fontSize: 12, fontFamily: 'JetBrains Mono, monospace',
          cursor: 'pointer', letterSpacing: '0.05em',
          backdropFilter: 'blur(8px)',
          transition: 'background 0.15s',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(79,142,247,0.15)' }}
        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(15,19,32,0.9)' }}
      >
        ⊙ reset view
      </button>
    </>
  )
}
