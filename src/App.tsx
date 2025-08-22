import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import { Toaster } from 'react-hot-toast';
import SharedPage from "./pages/SharedPage";
import RecentPage from "./pages/RecentPage";
import TrashPage from "./pages/TrashPage";

export default function App() {
  return (
    <>
      <Toaster position="top-center" />
    <Router>
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<Landing />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />

        {/* Protected Pages */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shared"
          element={
            <ProtectedRoute>
              <SharedPage/>
            </ProtectedRoute>
          }
        />

        <Route 
          path="/recent"
          element={
            <ProtectedRoute>
              <RecentPage />
            </ProtectedRoute>
          }
        />

        <Route 
          path="/trash"
          element={<TrashPage />}
        />

        {/* Catch-all fallback */}
        <Route path="*" element={<Landing />} />
      </Routes>
    </Router>
    </>
  );
}
