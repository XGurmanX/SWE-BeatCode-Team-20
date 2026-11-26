import dagre from "@dagrejs/dagre";
import type { Node, Edge } from '@xyflow/react'
// 

export interface TopicNodeType extends Node {
    id: string
}


export const NODE_WIDTH = 256
export const NODE_HEIGHT = 100

export function layoutNodes(nodes: TopicNodeType[], edges: Edge[]): TopicNodeType[] {
    const g = new dagre.graphlib.Graph()

    g.setGraph({ rankdir: 'TB', ranksep: 80, nodesep: 40})
    g.setDefaultEdgeLabel(()=>({}))

    nodes.forEach((n) => g.setNode(n.id, {width: NODE_WIDTH, height:NODE_HEIGHT}))
    edges.forEach((e) => g.setEdge(e.source, e.target))

    dagre.layout(g)

    return nodes.map((n) => {const {x,y} = g.node(n.id)
        return {...n, position: {x: x - NODE_WIDTH/2, y: y - NODE_HEIGHT / 2}}
    })
}