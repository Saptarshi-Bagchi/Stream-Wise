import { apiRequest } from "./apiClient";
import { config } from "../config";

const ALLOWED_TYPES = new Set([
  "video/mp4", "video/webm", "video/quicktime", "video/ogg"
]);
const ALLOWED_EXTENSIONS = /\.(mp4|webm|mov|ogv|ogg)$/i;

export function validateVideoFile(file) {
  if (!file) throw new Error("Choose a video file first.");
  const validType = ALLOWED_TYPES.has(file.type) || ALLOWED_EXTENSIONS.test(file.name);
  if (!validType) throw new Error("Unsupported format. Choose MP4, WebM, MOV or OGG.");
  const maxBytes = config.maxUploadMb * 1024 * 1024;
  if (file.size > maxBytes) throw new Error(`File exceeds the ${config.maxUploadMb} MB limit.`);
  return true;
}

export async function uploadVideo(file) {
  validateVideoFile(file);
  const form = new FormData();
  form.append("file", file);
  return apiRequest("/api/videos", { method: "POST", body: form });
}

export function isHlsUrl(value) {
  try { return new URL(value).pathname.toLowerCase().endsWith(".m3u8"); }
  catch { return false; }
}