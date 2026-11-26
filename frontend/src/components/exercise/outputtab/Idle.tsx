import { EmptyState } from "../../../components/exercise/PanelParts";

export default function Idle() {
    return (
        <EmptyState>
            <p>
                Press <span className="font-medium text-text">Run</span> to test your code.
            </p>
        </EmptyState>
    );
}