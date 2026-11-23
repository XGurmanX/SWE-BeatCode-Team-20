import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
// Paths assume this file sits next to Navbar.tsx (components/navbar/)
import Logo from "../Logo";
import NavbarButton from "./NavbarButton";
import { pages } from "./Navbar";
import { useUnitTest } from "../../hooks/useUnitTest"; // adjust path / user id as needed

// ---- Small inline icons (swap for an icon library if you add one) ----
const iconProps = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};
const ListIcon = () => (
  <svg {...iconProps}>
    <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
  </svg>
);
const TimerIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="13" r="8" />
    <path d="M12 9v4l2 2M10 2h4" />
  </svg>
);

// The steps inside every lesson. `path` is the segment after /unit/:unitId/lesson/:lessonId/
const steps = [
  { label: "Lesson", path: "video" },
  { label: "Example", path: "example" },
  { label: "Problem 1", path: "problem/1" },
  { label: "Problem 2", path: "problem/2" },
  { label: "Problem 3", path: "problem/3" },
];

// mm:ss (or h:mm:ss past an hour)
const formatTime = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};

export default function LessonNavbar() {
  const { unitId = "", lessonId = "" } = useParams();
  const { pathname } = useLocation();
  const { unit } = useUnitTest(unitId, "12345678");

  // Timer keeps running across step pages because the layout stays mounted.
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(true);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const lessons = unit?.lessonOverviews ?? [];
  const index = lessons.findIndex((l) => l.id === lessonId);

  // Which step are we on? Match the URL against each step's path.
  const lessonBase = `/unit/${unitId}/lesson/${lessonId}`;
  const stepIndex = steps.findIndex((s) => pathname === `${lessonBase}/${s.path}`);
  const prevStep = stepIndex > 0 ? steps[stepIndex - 1] : undefined;
  const nextStep = stepIndex >= 0 && stepIndex < steps.length - 1 ? steps[stepIndex + 1] : undefined;

  // Derived from the URL, no state needed: the first step goes back to Explore.
  const back = prevStep
    ? { label: `Back: ${prevStep.label}`, to: `${lessonBase}/${prevStep.path}` }
    : { label: "Back: Explore", to: `/explore?unit=${unitId}` };

  return (
    // Same shell as the main Navbar. items-center on every row keeps everything vertically centred.
    <nav className="shrink-0 flex items-center justify-between gap-4 px-4 w-full h-16 py-2 border-4 border-border">
      {/* Left: logo, unit, back/next */}
      <div className="flex items-center gap-3 min-w-0">
        <Logo />

        <div className="w-px h-6 bg-border shrink-0" />

        <Link to={`/explore?unit=${unitId}`} className="flex items-center gap-2 min-w-0">
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface text-text shrink-0">
            <ListIcon />
          </span>
          <span className="truncate text-lg font-bold tracking-tight text-text">
            {unit?.title ?? "Curriculum"}
          </span>
        </Link>

        <div className="flex items-center gap-1 shrink-0">
          <NavbarButton label={back.label} to={back.to} />
          {nextStep && (
            <NavbarButton label={`Next: ${nextStep.label}`} to={`${lessonBase}/${nextStep.path}`} />
          )}
        </div>
      </div>

      {/* Center: where you are in the unit */}
      {index >= 0 && (
        <p className="hidden lg:block font-mono text-xs text-muted truncate">
          Lesson {index + 1} of {lessons.length}
        </p>
      )}

      {/* Right: timer + the main navbar's page buttons */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className={`flex items-center gap-2 rounded-md px-3 py-2 font-mono text-sm ${
            running ? "text-text" : "text-muted"
          }`}
          aria-label={running ? "Pause timer" : "Resume timer"}
        >
          <TimerIcon />
          {formatTime(seconds)}
        </button>

        <div className="w-px h-6 bg-border" />

        {pages.map((page) => (
          <NavbarButton key={page.path} label={page.label} to={page.path} />
        ))}
      </div>
    </nav>
  );
}