import { ONLINE_PREDICTION_URL } from "./config";
import { Prediction } from "./plantDiseaseModel";

interface ApiPrediction {
  disease?: string;
  label?: string;
  confidence?: number | string;
  score?: number | string;
}

interface ApiResponse {
  predictions?: ApiPrediction[];
}

const normalizePrediction = (item: ApiPrediction): Prediction => ({
  disease: item.disease ?? item.label ?? "Unknown",
  confidence: Math.round(
    Number(
      typeof item.confidence !== "undefined" ? item.confidence : item.score ?? 0
    )
  ),
});

export async function predictPlantDiseaseOnline(
  imageUri: string
): Promise<Prediction[]> {
  if (!ONLINE_PREDICTION_URL) {
    throw new Error(
      "Prediction API URL is not configured. Set extra.predictionApiUrl in app.json."
    );
  }

  const formData = new FormData();
  formData.append("file", {
    uri: imageUri,
    name: "photo.jpg",
    type: "image/jpeg",
  } as any);

  const response = await fetch(ONLINE_PREDICTION_URL, {
    method: "POST",
    body: formData,
  });

  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(
      `Online prediction service returned an error (${response.status}).` +
        ` Body: ${responseText.slice(0, 200)}`
    );
  }

  let parsed: ApiResponse | ApiPrediction[];
  try {
    parsed = JSON.parse(responseText) as ApiResponse | ApiPrediction[];
  } catch (error) {
    throw new Error(
      `Online prediction service returned invalid JSON: ${responseText.slice(0, 200)}`
    );
  }

  const list = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed.predictions)
      ? parsed.predictions
      : [];

  return list.map(normalizePrediction);
}

