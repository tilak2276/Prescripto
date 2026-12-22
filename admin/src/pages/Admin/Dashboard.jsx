import React, { useContext, useEffect } from "react";
import { assets } from "../../assets/assets";
import { AdminContext } from "../../context/AdminContext";
import { AppContext } from "../../context/AppContext";
import {
  SpecialityBarChart,
  StatusDonutChart,
} from "../../components/AnalyticsCharts";

const Dashboard = () => {
  const { aToken, getDashData, cancelAppointment, dashData } =
    useContext(AdminContext);
  const { slotDateFormat, currency } = useContext(AppContext);

  useEffect(() => {
    if (aToken) {
      getDashData();
    }
  }, [aToken]);

  if (!dashData) return null;

  const analytics = dashData.analytics || {};
  const status = analytics.statusBreakdown || {
    completed: 0,
    upcoming: 0,
    cancelled: 0,
  };

  return (
    <div className="m-5 flex flex-col gap-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex items-center gap-3 bg-white p-4 rounded-xl border border-gray-200 hover:shadow-sm transition">
          <img className="w-12" src={assets.doctor_icon} alt="Doctors" />
          <div>
            <p className="text-xl font-semibold text-gray-800">
              {dashData.doctors}
            </p>
            <p className="text-xs text-gray-500">Doctors</p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-white p-4 rounded-xl border border-gray-200 hover:shadow-sm transition">
          <img
            className="w-12"
            src={assets.appointments_icon}
            alt="Appointments"
          />
          <div>
            <p className="text-xl font-semibold text-gray-800">
              {dashData.appointments}
            </p>
            <p className="text-xs text-gray-500">Appointments</p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-white p-4 rounded-xl border border-gray-200 hover:shadow-sm transition">
          <img className="w-12" src={assets.patients_icon} alt="Patients" />
          <div>
            <p className="text-xl font-semibold text-gray-800">
              {dashData.patients}
            </p>
            <p className="text-xs text-gray-500">Patients</p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-white p-4 rounded-xl border border-gray-200 hover:shadow-sm transition">
          <img className="w-12" src={assets.earning_icon} alt="Revenue" />
          <div>
            <p className="text-xl font-semibold text-gray-800">
              {currency || "₹"}
              {analytics.revenue || 0}
            </p>
            <p className="text-xs text-gray-500">Collected Revenue</p>
          </div>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <StatusDonutChart
          completed={status.completed}
          upcoming={status.upcoming}
          cancelled={status.cancelled}
        />
        <SpecialityBarChart
          data={analytics.bySpeciality || []}
          currency={currency || "₹"}
        />
      </div>

      {/* Latest Bookings */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="flex items-center gap-2.5 px-5 py-4 border-b border-gray-200">
          <img src={assets.list_icon} alt="" className="w-5" />
          <p className="font-semibold text-gray-800 text-sm">Latest Bookings</p>
        </div>

        <div className="divide-y divide-gray-100">
          {dashData.latestAppointments.slice(0, 6).map((item) => (
            <div
              className="flex items-center px-5 py-3 gap-3 hover:bg-gray-50"
              key={item._id}
            >
              <img
                className="rounded-full w-10 h-10 object-cover bg-indigo-50"
                src={item.docData.image}
                alt={item.docData.name}
              />
              <div className="flex-1 text-sm min-w-0">
                <p className="text-gray-800 font-medium truncate">
                  {item.docData.name}
                </p>
                <p className="text-gray-500 text-xs">
                  {item.userData?.name} · {slotDateFormat(item.slotDate)} at{" "}
                  {item.slotTime}
                </p>
              </div>
              {item.cancelled ? (
                <span className="text-red-500 bg-red-50 px-2.5 py-1 rounded-full text-xs font-medium">
                  Cancelled
                </span>
              ) : item.isCompleted ? (
                <span className="text-green-600 bg-green-50 px-2.5 py-1 rounded-full text-xs font-medium">
                  Completed
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => cancelAppointment(item._id)}
                  aria-label="Cancel appointment"
                  className="hover:scale-105 transition"
                >
                  <img className="w-9" src={assets.cancel_icon} alt="Cancel" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
