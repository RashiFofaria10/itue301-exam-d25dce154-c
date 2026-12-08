
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import BookAppointmentPage from "./pages/BookAppointmentPage";
import MyAppointmentsPage from "./pages/MyAppointmentsPage";
import "./index.css";

// Lazy-loaded doctor panel creates a separate build chunk
const DoctorPanel = lazy(() => import("./pages/DoctorPanel"));

function AppRoutes() {
  const { user } = useAuth();

  return (
    <BrowserRouter>
      {user && <NavBar />}

      <Routes>
        <Route path="/" element={user ? <Navigate to="/book" replace /> : <LoginPage />} />

        <Route element={<ProtectedRoute allowedRoles={["patient"]} />}>
          <Route path="/book" element={<BookAppointmentPage />} />
          <Route path="/my-appointments" element={<MyAppointmentsPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["doctor"]} />}>
          <Route path="/doctor" element={
            <Suspense fallback={<div className="loading-screen">Loading Doctor Panel...</div>}>
              <DoctorPanel />
            </Suspense>
          } />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
