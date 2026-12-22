import React, { useState } from "react";
import Header from "../components/Header";
import SpecialityMenu from "../components/SpecialityMenu";
import TopDoctors from "../components/TopDoctors";
import Banner from "../components/Banner";
import SymptomMatcher from "../components/SymptomMatcher";

const Home = () => {
  const [matcherOpen, setMatcherOpen] = useState(false);

  return (
    <div>
      <Header />
      <SpecialityMenu />

      <div className="my-10 bg-indigo-50/80 border border-indigo-100 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
            Smart Triage Helper
          </span>
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mt-1">
            Not sure which specialist to book?
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Enter your symptoms to get an instant speciality recommendation and
            see available doctors right away.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMatcherOpen(true)}
          className="bg-primary text-white text-sm font-medium px-6 py-3 rounded-full whitespace-nowrap hover:opacity-90 transition"
        >
          Try Symptom Finder →
        </button>
      </div>

      <TopDoctors />
      <Banner />
      <SymptomMatcher open={matcherOpen} onClose={() => setMatcherOpen(false)} />
    </div>
  );
};

export default Home;
