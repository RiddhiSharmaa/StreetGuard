import { Route, Routes } from "react-router-dom";
import TopNav from "./components/TopNav";
import Feed from "./pages/Feed";
import Home from "./pages/Home";
import Map from "./pages/Map";
import Report from "./pages/Report";
import SOS from "./pages/SOS";

function App() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <TopNav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/report" element={<Report />} />
        <Route path="/map" element={<Map />} />
        <Route path="/feed" element={<Feed />} />
        <Route path="/sos" element={<SOS />} />
      </Routes>
    </div>
  );
}

export default App;
