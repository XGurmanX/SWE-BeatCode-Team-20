import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import type { Topic } from "../../testData/reactFlowNodes";
export type TopicNodeType = Node< Topic , 'topic'>

export function TopicNode({data}: NodeProps<TopicNodeType>) {
    const { title, lessonsDone, lessonsTotal } = data
    const percent = lessonsTotal === 0 ? 0 : Math.round((lessonsDone / lessonsTotal) * 100)

    let barColor = 'bg-primary'
    let borderColor = 'border-primary'
    if (lessonsDone == 0) {
        barColor = 'bg-muted'
        borderColor = "border-border-strong"
    } else if (lessonsDone >= lessonsTotal) {
        barColor = 'bg-success'
        borderColor = "border-success"
    }
    
    return (
        <div className={`flex w-64 flex-col rounded-md border-2 ${borderColor} bg-surface p-3`}>
            <Handle type="target" position={Position.Top} />
            <h3 className="text-lg font-semibold text-text">{title}</h3>
            <div className="mt-2 flex justify-between text-sm text-muted">
                <span>{lessonsDone}/{lessonsTotal} Lessons</span><span>{percent}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border">
                <div className={`h-full rounded-full ${barColor}`} style={{ width: `${percent}%` }} />
            </div>
            <Handle type="source" position={Position.Bottom} />
        </div>
    )
}