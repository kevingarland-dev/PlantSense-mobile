import Constants from "expo-constants";

const extras = Constants.expoConfig?.extra ?? {};
const rawUrl =
  typeof extras.predictionApiUrl === "string"
    ? extras.predictionApiUrl
    : undefined;

const ensureProtocol = (url: string | undefined): string | undefined => {
  if (!url) return undefined;
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  return `https://${url}`;
};

export const ONLINE_PREDICTION_URL =
  ensureProtocol(rawUrl) ?? "https://plantsense.up.railway.app/predict";

