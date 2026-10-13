import { useMemo, useRef } from 'react'
import { Background, BackgroundVariant, Controls, ReactFlow, type Edge } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { TopicNode, type TopicNodeType } from './TopicNode'
import { layoutNodes, NODE_WIDTH } from '../layout'
import { prerequisites, topics } from '../../testData/reactFlowNodes'

const nodeTypes = { topic: TopicNode }

const START_NODE_ID = 'arrays'
const TOP_MARGIN = 80

type AppProps = { onSelect: (label: string) => void }

export default function App({ onSelect }: AppProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)

  const { layoutedNodes, edges } = useMemo(() => {
    const nodes: TopicNodeType[] = topics.map((t) => ({ id: t.id, type: 'topic', position: { x: 0, y: 0 }, data: t }))
    const edges: Edge[] = prerequisites.map((p) => ({ id: `${p.from}-${p.to}`, source: p.from, target: p.to, type: 'straight' }))
    const layoutedNodes = layoutNodes(nodes, edges)
    return { layoutedNodes, edges }
  }, [])

  return (
    <div ref={wrapperRef} className="h-full w-full">
      <ReactFlow
        nodes={layoutedNodes}
        edges={edges}
        nodeTypes={nodeTypes}
        colorMode="dark"
        minZoom={0.5}
        maxZoom={1.5}
        onNodeClick={(_, node) => onSelect(String(node.data.id))}
        onInit={(flow) => {
          const startNode = layoutedNodes.find((n) => n.id === START_NODE_ID)
          if (!startNode) return

          const zoom = 1
          const height = wrapperRef.current?.clientHeight ?? 0

          const centerX = startNode.position.x + NODE_WIDTH / 2
          const centerY = startNode.position.y + (height / 2 - TOP_MARGIN) / zoom

          flow.setCenter(centerX, centerY, { zoom })
        }}
      >
        <Background variant={BackgroundVariant.Dots} />
        <Controls />
      </ReactFlow>
    </div>
  )
}