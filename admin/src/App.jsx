import React, { useContext } from "react";
import { DoctorContext } from "./context/DoctorContext";
import { AdminContext } from "./context/AdminContext";
import { Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Admin/Dashboard";
import AllAppointments from "./pages/Admin/AllAppointments";
import AddDoctor from "./pages/Admin/AddDoctor";
import DoctorsList from "./pages/Admin/DoctorsList";
import Login from "./pages/Login";
import DoctorAppointments from "./pages/Doctor/DoctorAppointments";
import DoctorDashboard from "./pages/Doctor/DoctorDashboard";
import DoctorProfile from "./pages/Doctor/DoctorProfile";

const App = () => {
  const { dToken } = useContext(DoctorContext);
  const { aToken } = useContext(AdminContext);

  if (!dToken && !aToken) {
    return (
      <>
        <ToastContainer position="top-right" autoClose={3000} />
        <Login />
      </>
    );
  }

  const defaultRoute = aToken ? "/admin-dashboard" : "/doctor-dashboard";

  return (
    <div className="bg-[#F8F9FD] min-h-screen">
      <ToastContainer position="top-right" autoClose={3000} />
      <Navbar />
      <div className="flex items-start">
        <Sidebar />
        <div className="flex-1 min-w-0">
          <Routes>
            <Route path="/" element={<Navigate to={defaultRoute} replace />} />

            {/* Admin-only routes */}
            <Route
              path="/admin-dashboard"
              element={aToken ? <Dashboard /> : <Navigate to={defaultRoute} replace />}
            />
            <Route
              path="/all-appointments"
              element={aToken ? <AllAppointments /> : <Navigate to={defaultRoute} replace />}
            />
            <Route
              path="/add-doctor"
              element={aToken ? <AddDoctor /> : <Navigate to={defaultRoute} replace />}
            />
            <Route
              path="/doctor-list"
              element={aToken ? <DoctorsList /> : <Navigate to={defaultRoute} replace />}
            />

            {/* Doctor-only routes */}
            <Route
              path="/doctor-dashboard"
              element={dToken ? <DoctorDashboard /> : <Navigate to={defaultRoute} replace />}
            />
            <Route
              path="/doctor-appointments"
              element={dToken ? <DoctorAppointments /> : <Navigate to={defaultRoute} replace />}
            />
            <Route
              path="/doctor-profile"
              element={dToken ? <DoctorProfile /> : <Navigate to={defaultRoute} replace />}
            />

            <Route path="*" element={<Navigate to={defaultRoute} replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default App;
