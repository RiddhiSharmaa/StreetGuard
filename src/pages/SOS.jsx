import { useState } from "react";
import { AlertTriangle, ChevronLeft, Footprints, Hand, Hospital, LocateFixed, PersonStanding, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";
import { mockHospitals } from "../data/mockData";
import { submitSos } from "../lib/api";

const biteLocations = [
  { label: "Hand", icon: Hand },
  { label: "Foot", icon: Footprints },
  { label: "Leg", icon: PersonStanding },
  { label: "Arm", icon: Hand },
  { label: "Face", icon: ShieldAlert },
  { label: "Other", icon: LocateFixed },
];

const severityOptions = [
  "Scratch or surface graze",
  "Broken skin with bleeding",
  "Deep wound or multiple bites",
];

const symptomOptions = ["Foaming at mouth", "Unprovoked attack", "Behaving strangely", "Unknown"];

function SOS() {
  const [step, setStep] = useState(1);
  const [biteLocation, setBiteLocation] = useState("");
  const [severity, setSeverity] = useState("");
  const [symptoms, setSymptoms] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  const toggleSymptom = (value) => {
    setSymptoms((current) => (current.includes(value) ? current.filter((item) => item !== value) : [...current, value]));
  };

  const getGuidance = async () => {
    setLoading(true);
    const response = await submitSos({
      bite_location: biteLocation,
      severity,
      symptoms,
      lat: 28.6139,
      lng: 77.209,
    });
    setResult(response.data);
    setNotice(response.fallback ? "Emergency API unavailable. Showing fallback guidance based on your answers." : "");
    setLoading(false);
    setStep("result");
  };

  const verdictTone =
    result?.verdict === "high"
      ? "border-red-200 bg-red-50 text-red-800"
      : "border-amber-200 bg-amber-50 text-amber-800";

  return (
    <div className="page-shell">
      <div className="mx-auto max-w-2xl space-y-8">
        <div className="space-y-4">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-urgent">
            <ChevronLeft className="h-4 w-4" />
            Back
          </Link>
          <div className="rounded-[28px] bg-urgent px-8 py-6 text-white shadow-soft">
            <div className="mb-3 flex items-center gap-3">
              <AlertTriangle className="h-7 w-7" />
              <h1 className="font-display text-[28px] font-semibold">Dog Bite SOS</h1>
            </div>
            <p className="max-w-xl text-base text-red-50">Rabies is fatal once symptoms appear. Act within 24 hours.</p>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((item) => {
              const active = step === "result" ? item <= 4 : item <= step;
              return <div key={item} className={`h-2 rounded-full ${active ? "bg-urgent" : "bg-stone-200"}`} />;
            })}
          </div>
        </div>

        {step === 1 && (
          <section className="space-y-8">
            <div className="space-y-2">
              <h2 className="font-display text-[28px] font-semibold text-stone-900">Where on your body?</h2>
              <p className="text-base text-stone-600">Choose the bite location so we can estimate exposure risk.</p>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {biteLocations.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setBiteLocation(item.label)}
                  className={`flex min-h-[132px] flex-col items-center justify-center rounded-xl border-2 bg-white px-4 text-center ${
                    biteLocation === item.label ? "border-urgent bg-red-50" : "border-transparent hover:border-red-200"
                  }`}
                >
                  <item.icon className="mb-3 h-7 w-7 text-urgent" />
                  <span className="font-semibold text-stone-800">{item.label}</span>
                </button>
              ))}
            </div>
            <div className="flex justify-end">
              <button type="button" onClick={() => setStep(2)} disabled={!biteLocation} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-urgent px-8 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300">
                Next
              </button>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="space-y-8">
            <div className="space-y-2">
              <h2 className="font-display text-[28px] font-semibold text-stone-900">How serious is the wound?</h2>
              <p className="text-base text-stone-600">Pick the option that matches the deepest wound you can see.</p>
            </div>
            <div className="space-y-4">
              {severityOptions.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSeverity(item)}
                  className={`flex min-h-14 w-full items-center rounded-xl border-2 bg-white px-5 text-left font-semibold ${
                    severity === item ? "border-urgent bg-red-50 text-stone-900" : "border-transparent text-stone-700 hover:border-red-200"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="flex justify-between">
              <button type="button" onClick={() => setStep(1)} className="secondary-button">
                Back
              </button>
              <button type="button" onClick={() => setStep(3)} disabled={!severity} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-urgent px-8 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300">
                Next
              </button>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="space-y-8">
            <div className="space-y-2">
              <h2 className="font-display text-[28px] font-semibold text-stone-900">What was the dog doing?</h2>
              <p className="text-base text-stone-600">Select all that apply. If you are unsure, choose Unknown.</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {symptomOptions.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleSymptom(item)}
                  className={`flex min-h-[92px] items-center justify-center rounded-xl border-2 bg-white px-5 text-center font-semibold ${
                    symptoms.includes(item) ? "border-urgent bg-red-50" : "border-transparent hover:border-red-200"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="flex justify-between">
              <button type="button" onClick={() => setStep(2)} className="secondary-button">
                Back
              </button>
              <button
                type="button"
                onClick={getGuidance}
                disabled={loading || symptoms.length === 0}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-urgent px-8 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:bg-stone-300"
              >
                {loading ? "Processing..." : "Get guidance"}
              </button>
            </div>
          </section>
        )}

        {step === "result" && result && (
          <section className="space-y-6">
            {notice && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
                {notice}
              </div>
            )}
            <div className="grid grid-cols-[1.1fr_0.9fr] gap-6">
              <div className="space-y-5">
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
                  <h2 className="mb-4 font-display text-2xl font-semibold text-red-800">Do this RIGHT NOW</h2>
                  <ol className="space-y-3 text-sm leading-7 text-red-900">
                    {result.steps.map((item, index) => (
                      <li key={item} className="flex gap-3">
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white font-semibold text-red-700">
                          {index + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className={`rounded-2xl border p-6 ${verdictTone}`}>
                  <h2 className="mb-3 font-display text-2xl font-semibold">Risk assessment</h2>
                  <p className="text-base leading-7">{result.explanation}</p>
                </div>
              </div>

              <div className="space-y-4">
                {mockHospitals.slice(0, 2).map((hospital) => (
                  <div key={hospital.name} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex items-start gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary">
                        <Hospital className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-stone-900">{hospital.name}</h3>
                        <p className="mt-1 text-sm leading-6 text-stone-600">{hospital.address}</p>
                        <p className="mt-1 text-sm font-medium text-stone-400">{hospital.distance}</p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <a href={`tel:${hospital.phone}`} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-urgent px-4 py-3 font-semibold text-white">
                        Call Now
                      </a>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hospital.name + " " + hospital.address)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-stone-200 bg-white px-4 py-3 font-semibold text-stone-800 hover:border-urgent hover:text-urgent"
                      >
                        Directions
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-center text-sm leading-6 text-stone-400">
              StreetGuard provides emergency guidance support, not a medical diagnosis. If bleeding is severe, the bite is on the face, or the dog showed unusual behavior, seek emergency care immediately.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

export default SOS;
