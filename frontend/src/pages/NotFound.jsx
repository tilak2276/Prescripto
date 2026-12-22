import React from "react";
import { useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[62vh] flex flex-col items-center justify-center text-center px-4 gap-4">
      <span className="text-xs font-semibold uppercase tracking-widest text-primary bg-indigo-50 px-3 py-1 rounded-full">
        404 — Page Not Found
      </span>
      <h1 className="text-3xl sm:text-4xl font-semibold text-gray-800">
        We couldn’t find that page
      </h1>
      <p className="text-sm text-gray-500 max-w-md">
        The link may be outdated or the address may have a typo. Browse doctors
        or return to the homepage to book your next appointment.
      </p>
      <div className="flex flex-wrap gap-3 mt-2 justify-center">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="bg-primary text-white px-6 py-2.5 rounded-full text-sm font-medium hover:opacity-90 transition"
        >
          Go Home
        </button>
        <button
          type="button"
          onClick={() => navigate("/doctors")}
          className="border border-gray-300 text-gray-700 px-6 py-2.5 rounded-full text-sm font-medium hover:border-primary hover:text-primary transition"
        >
          Browse Doctors
        </button>
      </div>
    </div>
  );
};

export default NotFound;
