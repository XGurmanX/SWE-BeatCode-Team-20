import { EmptyState, Spinner } from "../../../components/exercise/PanelParts";

export default function Running() {
    return (
        <EmptyState>
            <div className="flex items-center gap-2">
                <Spinner />
                <span>Running…</span>
            </div>
        </EmptyState>
    );
}