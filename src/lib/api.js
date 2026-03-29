import axios from "axios";
import { mockDogs } from "../data/mockData";

export const API = axios.create({ baseURL: "http://localhost:8000" });

const DELHI_CENTER = { latitude: 28.6139, longitude: 77.209 };

export function normalizeDogReport(dog, index = 0) {
  const assessment = dog.assessment || {};
  return {
    id: dog.id || dog.dog_id || String(index + 1),
    dog_id: dog.dog_id || dog.id || String(index + 1),
    image_url: dog.image_url || mockDogs[index % mockDogs.length].image_url,
    latitude: Number(dog.latitude ?? dog.lat ?? DELHI_CENTER.latitude),
    longitude: Number(dog.longitude ?? dog.lng ?? DELHI_CENTER.longitude),
    location_address: dog.location_address || dog.address || "Reported location in New Delhi",
    priority: dog.priority || assessment.priority || "medium",
    priority_reason: dog.priority_reason || assessment.priority_reason || "Needs attention based on the submitted report.",
    is_injured: dog.is_injured ?? assessment.is_injured ?? false,
    is_aggressive: dog.is_aggressive ?? assessment.is_aggressive ?? false,
    condition: dog.condition || assessment.condition || "A community member requested help for this dog.",
    estimated_age: dog.estimated_age || assessment.estimated_age || "adult",
    rescue_needed: dog.rescue_needed ?? assessment.rescue_needed ?? true,
    rescue_dispatched: dog.rescue_dispatched ?? (dog.status === "rescue_dispatched"),
    status: dog.status || (dog.rescue_dispatched ? "rescue_dispatched" : "reported"),
    ngo_name: dog.ngo_name || null,
    reported_at: dog.reported_at || new Date().toISOString(),
    is_vaccinated: dog.is_vaccinated ?? false,
  };
}

export async function fetchDogs() {
  try {
    const { data } = await API.get("/dogs");
    if (!Array.isArray(data)) {
      throw new Error("Unexpected response");
    }
    return { data: data.map(normalizeDogReport), fallback: false };
  } catch (error) {
    return { data: mockDogs.map(normalizeDogReport), fallback: true, error };
  }
}

export async function submitDogReport(payload) {
  const formData = new FormData();
  formData.append("image", payload.image);
  formData.append("latitude", payload.latitude);
  formData.append("longitude", payload.longitude);
  formData.append("address", payload.address);
  formData.append("description", payload.description);

  try {
    const { data } = await API.post("/report", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return { data, fallback: false };
  } catch (error) {
    const fallbackPriority = payload.description.toLowerCase().match(/blood|hit|injur|limp|fracture|wheel|vehicle/)
      ? "urgent"
      : payload.description.toLowerCase().match(/mange|weak|sick|thin|wound/)
        ? "medium"
        : "low";

    return {
      fallback: true,
      error,
      data: {
        dog_id: `mock-${Date.now()}`,
        status: "success",
        assessment: {
          priority: fallbackPriority,
          priority_reason:
            fallbackPriority === "urgent"
              ? "Visible signs suggest immediate rescue is needed."
              : fallbackPriority === "medium"
                ? "The dog appears to need medical attention soon."
                : "The dog may not be critically injured but still needs monitoring.",
          is_injured: fallbackPriority !== "low",
          is_aggressive: false,
          estimated_age: "adult",
          condition: payload.description || "Community member reported a stray dog needing help.",
          rescue_needed: true,
        },
        rescue_dispatched: fallbackPriority !== "low",
        ngo_name: fallbackPriority === "urgent" ? "Friendicoes SECA" : "Jeev Ashram",
      },
    };
  }
}

export async function submitSos(payload) {
  try {
    const { data } = await API.post("/sos", payload);
    return { data, fallback: false };
  } catch (error) {
    const severe = payload.severity === "Deep wound or multiple bites" || payload.bite_location === "Face";
    const suspicious = payload.symptoms.some((item) => item !== "Unknown");
    return {
      fallback: true,
      error,
      data: {
        verdict: severe || suspicious ? "high" : "moderate",
        explanation: severe || suspicious
          ? "This bite carries a high rabies exposure risk and needs urgent medical care."
          : "This still needs same-day wound cleaning and a clinician's advice on rabies vaccination.",
        steps: [
          "Wash the wound with soap and running water for 15 minutes immediately.",
          "Apply povidone-iodine or another antiseptic if available.",
          "Go to the nearest emergency department today for rabies vaccine assessment.",
          severe ? "Ask the doctor about rabies immunoglobulin for Category III exposure." : "Monitor for swelling or worsening pain while traveling.",
        ],
      },
    };
  }
}
