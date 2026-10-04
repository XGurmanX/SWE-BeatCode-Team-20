import type { Edge } from '@xyflow/react'

import type { TopicNodeType } from '../components/TopicNode'

export const initialNodes: TopicNodeType[] = [
  {
    id: 'n1',
    position: { x: 150, y: 0 },
    data: { title: 'Arrays', lessonsDone: 3, lessonsTotal: 3 },
    type: 'topic',
  },
  {
    id: 'n2',
    position: { x: 0, y: 200 },
    data: { title: 'Stacks', lessonsDone: 1, lessonsTotal: 3 },
    type: 'topic',
  },
  {
    id: 'n3',
    position: { x: 300, y: 200 },
    data: { title: 'Two Pointer', lessonsDone: 0, lessonsTotal: 3 },
    type: 'topic',
  },
]

export const initialEdges: Edge[] = [
    {
        id:'n1-n2',
        source: 'n1',
        target: 'n2',
        type:'straight',
    },
    {
        id: 'n1-n3',
        source: 'n1',
        target: 'n3',
        type: 'straight',
    }
]