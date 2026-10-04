import {ReactFlow, Background, Controls} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { initialNodes, initialEdges } from '../testData/reactFlowNodes';
import { TopicNode } from './TopicNode';

const nodeTypes = {topic: TopicNode}

type AppProps = { onSelect: (label:string) => void}

export default function App({ onSelect }: AppProps) {
    return (
        <div style={{height: '100%', width: '100%'}}>
            <ReactFlow 
            colorMode="dark" 
            nodeTypes={nodeTypes} 
            nodes={initialNodes} 
            edges={initialEdges} 
            fitView 
            fitViewOptions={{ padding: 0.3, maxZoom: 1.5, minZoom: 4}}
            onNodeClick={(_, node) => onSelect(String(node.data.title))}>
                <Background />
                <Controls />
            </ReactFlow>
        </div>
    )
}