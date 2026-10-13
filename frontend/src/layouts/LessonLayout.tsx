import LessonNavbar from "../components/navbars/LessonNavbar";
import { Outlet } from "react-router";

export default function LessonLayout() {
  return (
    <div className="flex flex-col h-screen">
      <LessonNavbar />
      <main className="flex-1 min-h-0"><Outlet /></main>
    </div>
  );
}