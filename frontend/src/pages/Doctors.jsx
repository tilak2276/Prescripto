import React, { useContext, useMemo, useState } from "react";
import { AppContext } from "../context/AppContext";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

const SPECIALITIES = [
  "General physician",
  "Gynecologist",
  "Dermatologist",
  "Pediatricians",
  "Neurologist",
  "Gastroenterologist",
];

const parseYears = (exp = "") => {
  const match = String(exp).match(/\d+/);
  return match ? Number(match[0]) : 0;
};

const Doctors = () => {
  const { speciality } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilter, setShowFilter] = useState(false);
  const navigate = useNavigate();

  const { doctors, loadingDoctors, currencySymbol } = useContext(AppContext);

  const query = searchParams.get("q") || "";
  const availableOnly = searchParams.get("available") === "true";
  const sortBy = searchParams.get("sort") || "default";

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === "default" || value === "false") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const filteredDoctors = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = doctors.filter((doc) => {
      if (speciality && doc.speciality !== speciality) return false;
      if (availableOnly && !doc.available) return false;
      if (q) {
        const hay = `${doc.name} ${doc.speciality} ${doc.degree || ""} ${doc.about || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "fee-asc") {
      list = [...list].sort((a, b) => (a.fees || 0) - (b.fees || 0));
    } else if (sortBy === "fee-desc") {
      list = [...list].sort((a, b) => (b.fees || 0) - (a.fees || 0));
    } else if (sortBy === "experience") {
      list = [...list].sort(
        (a, b) => parseYears(b.experience) - parseYears(a.experience)
      );
    }
    return list;
  }, [doctors, speciality, query, availableOnly, sortBy]);

  const hasFilters = Boolean(speciality || query || availableOnly || sortBy !== "default");

  const clearAll = () => {
    setSearchParams({}, { replace: true });
    navigate("/doctors");
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-gray-600 text-sm">
            Browse verified specialists, compare fees, and book instantly.
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {loadingDoctors
              ? "Loading doctors..."
              : `Showing ${filteredDoctors.length} doctor${filteredDoctors.length === 1 ? "" : "s"}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="search"
            value={query}
            onChange={(e) => updateParam("q", e.target.value)}
            placeholder="Search doctor or speciality..."
            aria-label="Search doctors"
            className="border border-gray-300 rounded-lg px-3.5 py-2 text-sm outline-none focus:border-primary w-full sm:w-64"
          />

          <select
            value={sortBy}
            onChange={(e) => updateParam("sort", e.target.value)}
            aria-label="Sort doctors"
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white outline-none focus:border-primary"
          >
            <option value="default">Sort: Recommended</option>
            <option value="fee-asc">Fee: Low to High</option>
            <option value="fee-desc">Fee: High to Low</option>
            <option value="experience">Most Experienced</option>
          </select>

          <label className="inline-flex items-center gap-2 text-xs text-gray-700 border border-gray-300 rounded-lg px-3 py-2 cursor-pointer select-none bg-white">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => updateParam("available", String(e.target.checked))}
              className="accent-primary"
            />
            Available only
          </label>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-start gap-5 mt-5">
        <button
          type="button"
          onClick={() => setShowFilter(!showFilter)}
          className={`py-1.5 px-4 border rounded-lg text-sm transition-all sm:hidden ${showFilter ? "bg-primary text-white border-primary" : ""}`}
        >
          Specialities
        </button>

        <div
          className={`flex-col gap-3 text-sm text-gray-600 min-w-[200px] ${showFilter ? "flex" : "hidden sm:flex"}`}
        >
          {SPECIALITIES.map((spec) => {
            const active = speciality === spec;
            return (
              <button
                key={spec}
                type="button"
                onClick={() =>
                  active ? navigate("/doctors") : navigate(`/doctors/${spec}`)
                }
                className={`text-left pl-3 py-2 pr-8 border rounded-lg transition-all cursor-pointer ${active ? "bg-[#E2E5FF] text-gray-900 border-primary/40 font-medium" : "border-gray-300 hover:border-primary"}`}
              >
                {spec}
              </button>
            );
          })}

          {hasFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="text-left text-xs text-primary underline pl-1 mt-1"
            >
              Clear all filters
            </button>
          )}
        </div>

        <div className="w-full grid grid-cols-auto gap-4 gap-y-6">
          {loadingDoctors ? (
            Array.from({ length: 8 }, (_, idx) => (
              <div
                key={`skeleton-${idx}`}
                className="border border-gray-200 rounded-xl overflow-hidden animate-pulse"
              >
                <div className="bg-gray-200 h-56 w-full" />
                <div className="p-4 flex flex-col gap-2.5">
                  <div className="h-3 w-20 bg-gray-200 rounded" />
                  <div className="h-4 w-3/4 bg-gray-200 rounded" />
                  <div className="h-3 w-1/2 bg-gray-200 rounded" />
                </div>
              </div>
            ))
          ) : filteredDoctors.length === 0 ? (
            <div className="col-span-full border border-dashed border-gray-300 rounded-2xl p-10 text-center">
              <p className="text-gray-700 font-medium">
                No doctors match your current filters.
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Try clearing the search query or turning off “Available only”.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-4 bg-primary text-white text-xs px-5 py-2 rounded-full hover:opacity-90 transition"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredDoctors.map((item) => (
              <button
                key={item._id}
                type="button"
                onClick={() => {
                  navigate(`/appointment/${item._id}`);
                  window.scrollTo(0, 0);
                }}
                className="text-left border border-[#C9D8FF] rounded-xl overflow-hidden cursor-pointer hover:translate-y-[-6px] hover:shadow-md transition-all duration-300 bg-white"
              >
                <img
                  className="bg-[#EAEFFF] w-full aspect-[4/3] object-cover object-top"
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                />
                <div className="p-4">
                  <div
                    className={`flex items-center gap-2 text-xs ${item.available ? "text-green-600" : "text-gray-500"}`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${item.available ? "bg-green-500" : "bg-gray-400"}`}
                    />
                    <span>{item.available ? "Available" : "Not Available"}</span>
                  </div>
                  <p className="text-[#262626] text-lg font-medium mt-1">
                    {item.name}
                  </p>
                  <p className="text-[#5C5C5C] text-sm">{item.speciality}</p>
                  <div className="flex items-center justify-between text-xs text-gray-500 mt-2 pt-2 border-t border-gray-100">
                    <span>{item.experience}</span>
                    <span className="font-semibold text-gray-800">
                      {currencySymbol}
                      {item.fees}
                    </span>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Doctors;
