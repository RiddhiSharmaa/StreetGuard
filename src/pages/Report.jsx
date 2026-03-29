import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, CheckCircle2, ChevronLeft, MapPin, X, AlertTriangle, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import PriorityBadge from "../components/PriorityBadge";
import { submitDogReport } from "../lib/api";
import { staticMapUrl } from "../lib/formatters";

const initialLocation = { latitude: 28.6139, longitude: 77.209, address: "" };
const processingMessages = [
  "Analyzing the image with AI...",
  "Assessing injury severity...",
  "Finding nearest rescue NGO...",
  "Sending rescue alert...",
];

function Report() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState(initialLocation);
  const [hasDetectedLocation, setHasDetectedLocation] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [processingMessageIndex, setProcessingMessageIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [submissionNotice, setSubmissionNotice] = useState("");
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (step !== 3) return undefined;
    const interval = setInterval(() => {
      setProcessingMessageIndex((current) => (current + 1) % processingMessages.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [step]);

  const canProceedLocation = Boolean(hasDetectedLocation || location.address.trim());

  const previewMapUrl = useMemo(
    () => staticMapUrl(location.latitude, location.longitude),
    [location.latitude, location.longitude]
  );

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl("");
  };

  const resetFlow = () => {
    clearImage();
    setDescription("");
    setLocation(initialLocation);
    setHasDetectedLocation(false);
    setLocationError("");
    setSubmissionNotice("");
    setResult(null);
    setStep(1);
  };

  const handleImageSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const detectLocation = () => {
    setLocationError("");
    if (!navigator.geolocation) {
      setLocationError("Location detection is not supported on this browser. Enter a landmark instead.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setHasDetectedLocation(true);
        setLocation((current) => ({
          ...current,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }));
      },
      () => {
        setLocationError("We could not detect your location. Enter a nearby landmark so rescue teams can still find the dog.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async () => {
    if (!imageFile || isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setSubmissionNotice("");
    setStep(3);

    const response = await submitDogReport({
      image: imageFile,
      latitude: location.latitude,
      longitude: location.longitude,
      address: location.address || "Reported from detected location",
      description,
    });

    setResult(response.data);
    if (response.fallback) {
      setSubmissionNotice("The rescue server is unavailable, so this assessment is running in offline fallback mode.");
    }
    setStep(4);
    isSubmittingRef.current = false;
  };

  const assessment = result?.assessment;

  return (
    <div className="page-shell">
      <div className="mx-auto max-w-2xl space-y-8">
        <div className="space-y-4">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-primary">
            <ChevronLeft className="h-4 w-4" />
            Back
          </Link>
          <div className="grid grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className={`h-2 rounded-full ${item <= step ? "bg-primary" : "bg-stone-200"}`} />
            ))}
          </div>
        </div>

        {step === 1 && (
          <section className="space-y-8">
            <div className="space-y-2">
              <h1 className="font-display text-[28px] font-semibold text-stone-900">Photograph the dog</h1>
              <p className="text-base text-stone-600">Take a clear photo showing the dog&apos;s condition</p>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="relative">
                <label className="flex h-[320px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-300 bg-white px-6 text-center hover:border-primary hover:bg-primary-light/40">
                  {previewUrl ? (
                    <img src={previewUrl} alt="Selected dog report preview" className="h-full w-full rounded-2xl object-cover" />
                  ) : (
                    <div className="space-y-3">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-light text-primary">
                        <Camera className="h-8 w-8" />
                      </div>
                      <div>
                        <p className="font-semibold text-stone-900">Click to upload a photo</p>
                        <p className="mt-2 text-sm leading-6 text-stone-500">A clear photo helps StreetGuard assess urgency and route rescue correctly.</p>
                      </div>
                    </div>
                  )}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageSelect} />
                </label>
                {previewUrl && (
                  <button
                    type="button"
                    onClick={clearImage}
                    className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-stone-700 shadow-sm hover:bg-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="space-y-3">
                <label className="text-sm font-semibold text-stone-800">Describe what you see</label>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  className="input-base min-h-[180px] resize-none"
                  placeholder="e.g. Dog is limping badly near the gate, appears to have been hit by a vehicle"
                />
                <div className="rounded-2xl bg-stone-100 p-4 text-sm leading-6 text-stone-600">
                  Mention bleeding, limping, breathing difficulty, visible wounds, or whether the dog seems unable to stand. A few clear details help speed up rescue.
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <button type="button" onClick={() => setStep(2)} disabled={!imageFile} className="primary-button px-8 disabled:cursor-not-allowed disabled:bg-stone-300">
                Next
              </button>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="space-y-8">
            <div className="space-y-2">
              <h1 className="font-display text-[28px] font-semibold text-stone-900">Where is the dog?</h1>
              <p className="text-base text-stone-600">Share the nearest landmark or let us detect your current location.</p>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <button type="button" onClick={detectLocation} className="secondary-button w-full justify-center gap-3 border-primary/30 text-primary hover:bg-primary-light">
                  <MapPin className="h-5 w-5" />
                  Detect my location
                </button>

                {hasDetectedLocation && (
                  <div className="rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                    <div className="flex items-center gap-2 font-semibold">
                      <CheckCircle2 className="h-4 w-4" />
                      Location detected
                    </div>
                    <p className="mt-2">Lat {location.latitude.toFixed(5)}, Lng {location.longitude.toFixed(5)}</p>
                  </div>
                )}

                {locationError && (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    {locationError}
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-stone-800">Or enter an address / landmark</label>
                  <input
                    type="text"
                    value={location.address}
                    onChange={(event) => setLocation((current) => ({ ...current, address: event.target.value }))}
                    className="input-base"
                    placeholder="e.g. Near Gate 3, Lajpat Nagar Market"
                  />
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
                <img src={previewMapUrl} alt="Static map preview of reported dog location" className="h-64 w-full object-cover" />
              </div>
            </div>
            <div className="flex justify-between">
              <button type="button" onClick={() => setStep(1)} className="secondary-button">
                Back
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!canProceedLocation}
                className="primary-button px-8 disabled:cursor-not-allowed disabled:bg-stone-300"
              >
                Submit Report
              </button>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="flex min-h-[520px] flex-col items-center justify-center rounded-[32px] border border-stone-200 bg-white text-center shadow-soft">
            <div className="spinner-ring mb-8 h-16 w-16" />
            <h1 className="font-display text-[28px] font-semibold text-stone-900">Processing rescue request</h1>
            <p className="mt-4 text-lg text-stone-600">{processingMessages[processingMessageIndex]}</p>
            <p className="mt-2 max-w-md text-sm leading-6 text-stone-400">
              StreetGuard is evaluating the report, prioritizing urgency, and preparing a structured NGO alert.
            </p>
          </section>
        )}

        {step === 4 && result && assessment && (
          <section className="space-y-6">
            {submissionNotice && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
                {submissionNotice}
              </div>
            )}

            <div className="grid grid-cols-[1.1fr_0.9fr] gap-6">
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <div className={`result-pop flex h-16 w-16 items-center justify-center rounded-full ${result.status === "duplicate" ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"}`}>
                    {result.status === "duplicate" ? <AlertTriangle className="h-8 w-8" /> : <CheckCircle2 className="h-8 w-8" />}
                  </div>
                  <div className="space-y-2">
                    <PriorityBadge priority={assessment.priority} size="lg" />
                    <h1 className="font-display text-[28px] font-semibold text-stone-900">
                      {result.status === "duplicate" ? "Possible duplicate report detected" : "Report submitted successfully"}
                    </h1>
                  </div>
                </div>

                <div className="surface-card p-6">
                  <h2 className="mb-4 text-lg font-semibold text-stone-900">Assessment details</h2>
                  <p className="mb-5 text-base leading-7 text-stone-700">{assessment.condition}</p>
                  <div className="flex flex-wrap gap-3">
                    <span className={`rounded-full px-4 py-2 text-sm font-semibold ${assessment.is_injured ? "bg-red-100 text-red-700" : "bg-stone-100 text-stone-600"}`}>
                      {assessment.is_injured ? "Injured" : "No visible injury"}
                    </span>
                    <span className="rounded-full bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-700">
                      {assessment.estimated_age}
                    </span>
                    <span className={`rounded-full px-4 py-2 text-sm font-semibold ${assessment.is_aggressive ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"}`}>
                      {assessment.is_aggressive ? "Aggressive behavior" : "Not aggressive"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {result.rescue_dispatched && (
                  <div className="rounded-2xl border border-green-200 bg-green-50 p-5 text-green-800">
                    <div className="mb-2 flex items-center gap-2 font-semibold">
                      <ShieldCheck className="h-5 w-5" />
                      Rescue dispatched
                    </div>
                    <p>Ambulance alert: {result.ngo_name} has been notified and is dispatching rescue.</p>
                  </div>
                )}

                {result.status === "duplicate" && (
                  <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5 text-blue-800">
                    This dog was already reported nearby. Rescue is on the way.
                  </div>
                )}

                <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                  <h2 className="mb-2 text-lg font-semibold text-stone-900">Why this priority?</h2>
                  <p className="leading-7 text-stone-600">{assessment.priority_reason}</p>
                </div>

                <div className="flex gap-3">
                  <button type="button" onClick={resetFlow} className="secondary-button flex-1 border-primary text-primary">
                    Report Another Dog
                  </button>
                  <button type="button" onClick={() => navigate("/map")} className="primary-button flex-1">
                    View on Map
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default Report;
