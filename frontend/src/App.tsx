import { Routes, Route, Navigate } from "react-router"
import Home from "./pages/Home"
import Explore from "./pages/Explore"
import Problems from "./pages/Problems"
import Account from "./pages/Account"
import Navbar from "./components/Navbar"

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/home" element={<Home />}/>
        <Route path="/explore" element={<Explore />}/>
        <Route path="/problems" element={<Problems />}/>
        <Route path="/Account" element={<Account />}/>
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </>
  ) 
}

export default App