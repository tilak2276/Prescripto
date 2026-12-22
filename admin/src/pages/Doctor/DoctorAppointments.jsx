import React, { useContext, useEffect, useMemo, useState } from "react";
import { DoctorContext } from "../../context/DoctorContext";
import { AppContext } from "../../context/AppContext";
import { assets } from "../../assets/assets";
import { exportAppointmentsCsv } from "../../utils/exportCsv";

const PAGE_SIZE = 10;

const DoctorAppointments = () => {
  const {
    dToken,
    appointments,
    getAppointments,
    cancelAppointment,
    completeAppointment,
  } = useContext(DoctorContext);
  const { slotDateFormat, calculateAge, currency } = useContext(AppContext);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (dToken) getAppointments();
  }, [dToken]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return appointments.filter((item) => {
      if (statusFilter === "cancelled" && !item.cancelled) return false;
      if (statusFilter === "completed" && !item.isCompleted) return false;
      if (statusFilter === "upcoming" && (item.cancelled || item.isCompleted))
        return false;
      if (q && !(item.userData?.name || "").toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [appointments, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="w-full max-w-6xl m-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <p className="text-lg font-semibold text-gray-800">
          My Appointments ({filtered.length})
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search patient..."
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-primary bg-white"
          />
          <button
            type="button"
            onClick={() => exportAppointmentsCsv(filtered, "doctor-appointments.csv")}
            className="border border-gray-300 bg-white text-gray-700 text-xs font-medium px-3.5 py-2 rounded-lg hover:border-primary hover:text-primary transition"
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        {["all", "upcoming", "completed", "cancelled"].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => {
              setStatusFilter(status);
              setPage(1);
            }}
            className={`text-xs px-3 py-1.5 rounded-full border capitalize transition ${statusFilter === status ? "bg-primary text-white border-primary" : "bg-white text-gray-600 border-gray-200 hover:border-primary"}`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl text-sm max-h-[72vh] overflow-y-auto">
        <div className="max-sm:hidden grid grid-cols-[0.5fr_2fr_1fr_1fr_2.5fr_1fr_1.2fr] gap-1 py-3 px-6 border-b text-xs font-semibold text-gray-500 uppercase">
          <p>#</p>
          <p>Patient</p>
          <p>Payment</p>
          <p>Age</p>
          <p>Date &amp; Time</p>
          <p>Fees</p>
          <p>Action</p>
        </div>

        {pageItems.length === 0 ? (
          <p className="text-center text-gray-400 py-10 text-sm">
            No appointments found.
          </p>
        ) : (
          pageItems.map((item, index) => (
            <div
              className="flex flex-wrap justify-between max-sm:gap-5 max-sm:text-base sm:grid grid-cols-[0.5fr_2fr_1fr_1fr_2.5fr_1fr_1.2fr] gap-1 items-center text-gray-600 py-3 px-6 border-b hover:bg-gray-50"
              key={item._id}
            >
              <p className="max-sm:hidden">
                {(safePage - 1) * PAGE_SIZE + index + 1}
              </p>
              <div className="flex items-center gap-2">
                <img
                  src={item.userData.image}
                  className="w-8 h-8 rounded-full object-cover"
                  alt={item.userData.name}
                />
                <p className="text-gray-800 font-medium">{item.userData.name}</p>
              </div>
              <div>
                <p className="text-xs inline border border-primary px-2 rounded-full">
                  {item.payment ? "Online" : "CASH"}
                </p>
              </div>
              <p className="max-sm:hidden">{calculateAge(item.userData.dob)}</p>
              <p className="text-xs">
                {slotDateFormat(item.slotDate)}, {item.slotTime}
              </p>
              <p>
                {currency || "₹"}
                {item.amount}
              </p>
              {item.cancelled ? (
                <p className="text-red-500 text-xs font-medium">Cancelled</p>
              ) : item.isCompleted ? (
                <p className="text-green-600 text-xs font-medium">Completed</p>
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
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-3 text-xs text-gray-600">
          <span>
            Page {safePage} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 border rounded-lg bg-white disabled:opacity-40"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 border rounded-lg bg-white disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorAppointments;
