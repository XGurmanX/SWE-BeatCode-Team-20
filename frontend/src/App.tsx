import { Routes, Route, Navigate } from "react-router"
import Home from "./pages/Home"
import Explore from "./pages/Explore"
import Problems from "./pages/Problems"
import Account from "./pages/Account"
import Video from "./pages/lesson/Video"
import MainLayout from "./layouts/MainLayout"
import LessonLayout from "./layouts/LessonLayout"
import Problem from "./pages/lesson/Problem"
import { ProtectRoutes } from "./components/auth/ProtectRoutes"

function App() {
  return (
    <Routes>
      <Route element={<ProtectRoutes />}>

        <Route element={<MainLayout />}>
          <Route path="/explore" element={<Explore />} />
          <Route path="/problems" element={<Problems />} />
          <Route path="/account" element={<Account />} />
        </Route>

        <Route path="/unit/:unitId/lesson/:lessonId" element={<LessonLayout />}>
          <Route path="video" element={<Video />}></Route>
          <Route path="example" element={<Video />}></Route>
          <Route path="problem/:problemId" element={<Problem />}></Route>
        </Route>
      </Route>

      <Route element={<MainLayout />}>
        <Route path="/home" element={<Home />} />
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Route>
    </Routes>
  )
}

export default App