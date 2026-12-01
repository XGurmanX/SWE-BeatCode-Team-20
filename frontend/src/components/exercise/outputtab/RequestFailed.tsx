import { EmptyState } from "../../../components/exercise/PanelParts";

export default function RequestFailed() {
    return (
        <EmptyState>
            <p className="font-medium text-red-400">The request failed.</p>
            <p>Please try again later.</p>
        </EmptyState>
    );
}