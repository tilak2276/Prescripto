import React, { useContext, useEffect } from "react";
import { DoctorContext } from "../../context/DoctorContext";
import { assets } from "../../assets/assets";
import { AppContext } from "../../context/AppContext";
import { StatusDonutChart } from "../../components/AnalyticsCharts";

const DoctorDashboard = () => {
  const {
    dToken,
    dashData,
    getDashData,
    cancelAppointment,
    completeAppointment,
  } = useContext(DoctorContext);
  const { slotDateFormat, currency } = useContext(AppContext);

  useEffect(() => {
    if (dToken) {
      getDashData();
    }
  }, [dToken]);

  if (!dashData) return null;

  const status = dashData.analytics?.statusBreakdown || {
    completed: 0,
    upcoming: 0,
    cancelled: 0,
  };

  return (
    <div className="m-5 flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex items-center gap-3 bg-white p-4 rounded-xl border border-gray-200">
          <img className="w-12" src={assets.earning_icon} alt="Earnings" />
          <div>
            <p className="text-xl font-semibold text-gray-800">
              {currency || "₹"}
              {dashData.earnings}
            </p>
            <p className="text-xs text-gray-500">Earnings</p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-white p-4 rounded-xl border border-gray-200">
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
        <div className="flex items-center gap-3 bg-white p-4 rounded-xl border border-gray-200">
          <img className="w-12" src={assets.patients_icon} alt="Patients" />
          <div>
            <p className="text-xl font-semibold text-gray-800">
              {dashData.patients}
            </p>
            <p className="text-xs text-gray-500">Patients</p>
          </div>
        </div>
      </div>

      <StatusDonutChart
        completed={status.completed}
        upcoming={status.upcoming}
        cancelled={status.cancelled}
      />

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
                src={item.userData.image}
                alt={item.userData.name}
              />
              <div className="flex-1 text-sm min-w-0">
                <p className="text-gray-800 font-medium truncate">
                  {item.userData.name}
                </p>
                <p className="text-gray-500 text-xs">
                  Booking on {slotDateFormat(item.slotDate)} · {item.slotTime}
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
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => cancelAppointment(item._id)}
                    aria-label="Cancel appointment"
                  >
                    <img className="w-9" src={assets.cancel_icon} alt="Cancel" />
                  </button>
                  <button
                    type="button"
                    onClick={() => completeAppointment(item._id)}
                    aria-label="Complete appointment"
                  >
                    <img className="w-9" src={assets.tick_icon} alt="Complete" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
