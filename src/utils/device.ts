/** Rough browser name from the user agent: Firefox, Edge, Chrome, Safari or Unknown. */
export function getBrowserInfo(): string {
  if (typeof navigator === "undefined") return "Unknown";
  const ua = navigator.userAgent;
  if (ua.includes("Firefox")) return "Firefox";
  if (ua.includes("Edg")) return "Edge";
  if (ua.includes("Chrome")) return "Chrome";
  if (ua.includes("Safari")) return "Safari";
  return "Unknown";
}

/** Rough OS name from the user agent: iOS, Android, macOS, Windows, Linux or Unknown. */
export function getSystemInfo(): string {
  if (typeof navigator === "undefined") return "Unknown";
  const ua = navigator.userAgent;
  // Mobile checks first: iOS UAs contain "Mac" and Android UAs contain "Linux".
  if (ua.includes("iPhone") || ua.includes("iPad")) return "iOS";
  if (ua.includes("Android")) return "Android";
  if (ua.includes("Mac")) return "macOS";
  if (ua.includes("Windows")) return "Windows";
  if (ua.includes("Linux")) return "Linux";
  return "Unknown";
}

/**
 * `"lat,lng"` from the Geolocation API, or `"permission_denied"` /
 * `"unavailable"`. Never rejects.
 */
export function getGeolocation(timeout = 5000): Promise<string> {
  return new Promise((resolve) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      resolve("unavailable");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve(`${coords.latitude},${coords.longitude}`),
      (error) =>
        resolve(error.code === error.PERMISSION_DENIED ? "permission_denied" : "unavailable"),
      { timeout },
    );
  });
}
