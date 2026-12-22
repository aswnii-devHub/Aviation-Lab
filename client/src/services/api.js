const API = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"
).replace(/\/+$/, "");

async function apiRequest(url, { timeoutMs = 60000, ...options } = {}) {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") || "";

    let data;

    if (contentType.includes("application/json")) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { error: text || "Unexpected server response." };
    }

    if (!response.ok) {
      throw new Error(data.error || `Request failed (${response.status}).`);
    }

    return data;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error(
        `The request took longer than ${Math.round(timeoutMs / 1000)} seconds. Please try again.`,
      );
    }

    if (error instanceof TypeError) {
      throw new Error(
        "Cannot reach the backend. Check your internet connection or try again later.",
      );
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export { API, apiRequest };
