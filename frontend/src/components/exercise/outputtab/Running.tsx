import { ClipLoader } from "react-spinners";

export default function Running() {
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <ClipLoader size={24} color="currentColor" /> Running…
        </div>
    )
}