import App from '../components/explore/ReactFlow';
import UnitOverview from '../components/explore/UnitOverview';
import { useSearchParams } from 'react-router';


function Explore() {
    const [searchParams, setSearchParams] = useSearchParams();
    const selectedUnit = searchParams.get("unit") ?? "arrays";
    console.log("selected:", selectedUnit);

    const selectUnit = (unitId: string) => {
        setSearchParams({ unit: unitId }, { replace: true });
    };
    
    return (
        <div className="flex flex-row h-[calc(100vh-4rem)]">
            <div className="w-2/3">
                <App onSelect={selectUnit}/>
            </div>
            <aside className="border-l-4 border-border ..."></aside>
            <div className="w-1/3">
                 {selectedUnit ? (
                <UnitOverview unitId={selectedUnit} />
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