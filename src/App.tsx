import { Routes, Route } from "react-router";
import Dashboard from "@/pages/Dashboard";
import ChildrenPage from "@/pages/ChildrenPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/children" element={<ChildrenPage />} />
    </Routes>
  );
}

export default App;
