import App from '../components/explore/ReactFlow';
import UnitOverview from '../components/explore/UnitOverview';
import { useSearchParams } from 'react-router';
import useUnits from "../hooks/useUnits";
import usePrerequisites from "../hooks/usePrerequisites";
import { Spinner } from "../components/exercise/PanelParts"; //Yeah I'm being really lazy by not refactoring the spinner out of just exercise but it's 10pm and I want to be done soon
import {useAuth0} from "@auth0/auth0-react"


function Explore() {
    const { isLoading, isAuthenticated, user } = useAuth0();
    console.log("Explore page login debugging")
    console.log({ isLoading, isAuthenticated, user });

    const {units, status: unitsStatus} = useUnits();
    const {prerequisites, status: prerequisitesStatus} = usePrerequisites('test-user');
    const [searchParams, setSearchParams] = useSearchParams();
    const selectedUnit = searchParams.get("unit") ?? "arrays";
    console.log("selected:", selectedUnit);

    const selectUnit = (unitId: string) => {
        setSearchParams({ unit: unitId }, { replace: true });
    };
    

    console.log("prerequisites:", prerequisites)
    console.log("units:", units)


    return (
        <div className="flex flex-row h-[calc(100vh-4rem)]">
            <div className="w-2/3">
                {unitsStatus === "Running" || prerequisitesStatus == "Running" ? (
                <Spinner />
            ) : (unitsStatus === "Error" || !units) && (prerequisitesStatus == "Error" || !prerequisites) ? (
                <h3>Cannot render map. Requesting units and prerequisites failed</h3>
            ) : (unitsStatus === "Error" || !units) ? (
                <h3>Cannot render map. Requesting units failed</h3>            
            ) :( prerequisitesStatus === "Error" || !prerequisites) ? (
                <h3>Cannot render map. Requesting prerequisites failed</h3>            
            ) :
            (
                <App onSelect={selectUnit} units={units} prerequisites={prerequisites} />
            )}
            </div>
            <aside className="border-l-4 border-border ..."></aside>
            <div className="w-1/3">
                 {selectedUnit ? (
                <UnitOverview unitId={selectedUnit} />
                ) : (
                <div className="flex h-full items-center justify-center bg-surface">
                    <p className="font-mono text-sm text-muted">Click a unit to see its lessons</p>
                </div>
                )}
            </div>
        </div>
    )
}

export default Explore