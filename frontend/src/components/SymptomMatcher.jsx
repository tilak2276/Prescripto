import React, { useContext, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";

const SYMPTOM_RULES = [
  {
    speciality: "Dermatologist",
    keywords: ["skin", "rash", "acne", "itch", "eczema", "hair", "allergy", "pimple", "nail"],
    reason: "Skin, hair, nail, and allergy concerns are best evaluated by a Dermatologist.",
  },
  {
    speciality: "Neurologist",
    keywords: ["headache", "migraine", "dizzy", "seizure", "nerve", "numb", "memory", "tremor", "stroke"],
    reason: "Recurring headaches, dizziness, or nerve symptoms align with Neurology.",
  },
  {
    speciality: "Gastroenterologist",
    keywords: ["stomach", "acid", "digest", "nausea", "bloat", "ulcer", "liver", "constipation", "diarrhea", "vomit"],
    reason: "Digestive, stomach, and liver symptoms are best handled by a Gastroenterologist.",
  },
  {
    speciality: "Pediatricians",
    keywords: ["child", "baby", "kid", "infant", "toddler", "newborn", "son", "daughter", "vaccine"],
    reason: "Health concerns for infants, children, and teens belong with a Pediatrician.",
  },
  {
    speciality: "Gynecologist",
    keywords: ["period", "pregnancy", "pregnant", "pelvic", "pcos", "women", "menstru", "fertility"],
    reason: "Women’s reproductive health and pregnancy care are managed by a Gynecologist.",
  },
  {
    speciality: "General physician",
    keywords: ["fever", "cold", "cough", "flu", "tired", "fatigue", "body", "pain", "throat", "checkup", "bp"],
    reason: "General symptoms like fever, cough, or routine checkups start with a General Physician.",
  },
];

const QUICK_CHIPS = [
  "Fever & cough",
  "Skin rash or acne",
  "Migraine headache",
  "Stomach pain",
  "Child fever",
  "Pregnancy checkup",
];

const SymptomMatcher = ({ open, onClose }) => {
  const { doctors, currencySymbol } = useContext(AppContext);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const match = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;

    let best = null;
    let bestScore = 0;

    for (const rule of SYMPTOM_RULES) {
      const score = rule.keywords.reduce(
        (acc, kw) => (q.includes(kw) ? acc + 1 : acc),
        0
      );
      if (score > bestScore) {
        bestScore = score;
        best = rule;
      }
    }

    if (!best) {
      best = SYMPTOM_RULES[SYMPTOM_RULES.length - 1];
    }

    const matchedDoctors = doctors
      .filter(
        (d) =>
          d.speciality.toLowerCase() === best.speciality.toLowerCase() &&
          d.available
      )
      .slice(0, 3);

    return { ...best, matchedDoctors };
  }, [query, doctors]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Smart Symptom Matcher"
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-xl p-6 sm:p-7 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b pb-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-primary bg-indigo-50 px-2.5 py-1 rounded-full">
              Smart Triage Helper
            </span>
            <h2 className="text-xl font-semibold text-gray-800 mt-2">
              Find the Right Specialist
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Describe your symptoms for an instant speciality recommendation
              (informational only, not medical advice).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close symptom matcher"
            className="text-gray-400 hover:text-gray-700 text-2xl leading-none px-1"
          >
            &times;
          </button>
        </div>

        <div className="mt-5">
          <label
            htmlFor="symptom-input"
            className="block text-xs font-medium text-gray-600 mb-1.5"
          >
            What are you experiencing?
          </label>
          <input
            id="symptom-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. recurring migraine headache and dizziness..."
            className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            autoFocus
          />

          <div className="flex flex-wrap gap-2 mt-3">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setQuery(chip)}
                className="text-xs px-3 py-1.5 rounded-full border border-gray-200 bg-gray-50 text-gray-600 hover:border-primary hover:text-primary transition"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {match && (
          <div className="mt-6 border border-indigo-100 bg-indigo-50/50 rounded-xl p-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <p className="text-xs text-indigo-600 font-medium">
                  Recommended Speciality
                </p>
                <p className="text-lg font-semibold text-gray-800">
                  {match.speciality}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate(`/doctors/${encodeURIComponent(match.speciality)}`);
                }}
                className="text-xs font-medium bg-primary text-white px-4 py-2 rounded-lg hover:opacity-90 transition"
              >
                View All →
              </button>
            </div>
            <p className="text-xs text-gray-600 mt-2">{match.reason}</p>

            {match.matchedDoctors.length > 0 && (
              <div className="mt-4 flex flex-col gap-2">
                {match.matchedDoctors.map((doc) => (
                  <button
                    key={doc._id}
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate(`/appointment/${doc._id}`);
                    }}
                    className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-2.5 text-left hover:border-primary transition"
                  >
                    <img
                      src={doc.image}
                      alt={doc.name}
                      className="w-11 h-11 rounded-full object-cover bg-indigo-50"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {doc.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {doc.experience} · {currencySymbol}
                        {doc.fees}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-primary whitespace-nowrap">
                      Book →
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SymptomMatcher;
