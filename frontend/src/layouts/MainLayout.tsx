import Navbar from "../components/navbars/Navbar";
import { Outlet } from "react-router";

export default function MainLayout() {
  return (
    <div className="flex flex-col h-screen">
      <Navbar />
      <main className="flex-1 min-h-0"><Outlet /></main>
    </div>
  );
}