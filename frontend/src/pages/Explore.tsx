import App from '../components/ReactFlow';
import { useState } from 'react';
import UnitOverview from '../components/unitOverview';


function Explore() {
    const [selectedLabel, setSelectedLabel] = useState<string | null>(null)
    console.log("selected:", selectedLabel);

    
    return (
        <div className="flex flex-row h-[calc(100vh-4rem)]">
            <div className="w-2/3">
                <App onSelect={setSelectedLabel}/>
            </div>
            <aside className="border-l-4 border-border ..."></aside>
            <div className="w-1/3">
                 {selectedLabel ? (
                <UnitOverview unitId={selectedLabel} />
                ) : (
                <div className="flex h-full items-center justify-center bg-surface">
                    <p className="font-mono text-sm text-muted">Click a topic to see its lessons</p>
                </div>
                )}
            </div>
        </div>
    )
}

export default Explore