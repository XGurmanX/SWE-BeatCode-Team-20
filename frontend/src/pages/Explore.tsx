import App from '../components/ReactFlow';
import { useState } from 'react';

function Explore() {
    const [selectedLabel, setSelectedLabel] = useState<string | null>(null)


    
    return (
        <div className="flex flex-row h-[calc(100vh-4rem)]">
            <div className="w-2/3">
                <App onSelect={setSelectedLabel}/>
            </div>
            <aside className="border-l-4 border-border ..."></aside>
            <div className="w-1/3">
                <p className="p-2 text-text">Selected: {selectedLabel ?? 'nothing yet'}</p>
            </div>
        </div>
    )
}

export default Explore