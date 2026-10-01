import { Routes, Route } from "react-router"
import Home from "./pages/Home"
import Explore from "./pages/Explore"
import Problems from "./pages/Problems"
import Account from "./pages/Account"

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />}/>
      <Route path="/explore" element={<Explore />}/>
      <Route path="/problems" element={<Problems />}/>
      <Route path="/Account" element={<Account />}/>
    </Routes>
  ) 
}

export default App