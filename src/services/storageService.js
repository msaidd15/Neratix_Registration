import { validatePaymentProofFile } from "../utils/validators";

const APPS_SCRIPT_TIMEOUT_MS = 10000;
const STATUS_POLL_TIMEOUT_MS = 20000;
const STATUS_POLL_INTERVAL_MS = 1500;

const readFileAsBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error("Gagal membaca file bukti pembayaran."));
    reader.readAsDataURL(file);
  });

const withTimeout = (promise, timeoutMs, timeoutMessage) =>
  Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => reject(new Error(timeoutMessage)), timeoutMs);
    }),
  ]);

const postAsTextPlainJson = (url, payload) =>
  withTimeout(
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      mode: "cors",
      redirect: "follow",
    }),
    APPS_SCRIPT_TIMEOUT_MS,
    "Request Apps Script timeout"
  );

const postAsFormUrlEncoded = (url, payload) =>
  withTimeout(
    fetch(url, {
      method: "POST",
      body: new URLSearchParams({ payload: JSON.stringify(payload) }),
      mode: "cors",
      redirect: "follow",
    }),
    APPS_SCRIPT_TIMEOUT_MS,
    "Request Apps Script timeout"
  );

const postAsNoCors = (url, payload) =>
  withTimeout(
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      mode: "no-cors",
      redirect: "follow",
    }),
    APPS_SCRIPT_TIMEOUT_MS,
    "Request Apps Script no-cors timeout"
  );

const parseUploadResponse = async (response) => {
  const raw = await response.text();
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error("Respons upload Google Drive tidak valid.");
  }
};

const createClientToken = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `token-${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const loadByJsonp = (url, errorMessage) =>
  new Promise((resolve, reject) => {
    const callbackId = `__jsonpCb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement("script");

    const cleanup = () => {
      if (script.parentNode) script.parentNode.removeChild(script);
      delete window[callbackId];
    };

    window[callbackId] = (data) => {
      cleanup();
      resolve(data || null);
    };

    script.src = `${url}${url.includes("?") ? "&" : "?"}callback=${callbackId}&_=${Date.now()}`;
    script.async = true;
    script.onerror = () => {
      cleanup();
      reject(new Error(errorMessage));
    };

    document.head.appendChild(script);
  });

const loadHealthByJsonp = (endpoint) =>
  loadByJsonp(
    `${endpoint}${endpoint.includes("?") ? "&" : "?"}action=health`,
    "Health check Apps Script gagal dimuat."
  );

const loadStatusByJsonp = (endpoint, clientToken, registrationId) =>
  loadByJsonp(
    `${endpoint}${endpoint.includes("?") ? "&" : "?"}action=status&clientToken=${encodeURIComponent(
      clientToken || ""
    )}&registrationId=${encodeURIComponent(registrationId || "")}`,
    "Gagal memuat status upload dari Apps Script."
  );

const pollStatusUntilFound = async (endpoint, clientToken, registrationId) => {
  const startedAt = Date.now();
  while (Date.now() - startedAt <= STATUS_POLL_TIMEOUT_MS) {
    const status = await loadStatusByJsonp(endpoint, clientToken, registrationId);
    if (status?.ok === false) {
      throw new Error(status.error || "Status upload Apps Script gagal.");
    }
    if (status?.ok && status?.found) {
      return status;
    }
    await sleep(STATUS_POLL_INTERVAL_MS);
  }
  throw new Error("Upload belum terverifikasi di Google Drive/Sheet.");
};

export const uploadPaymentProof = async ({
  registrationId,
  file,
  participant,
  onProgress,
}) => {
  const validationError = validatePaymentProofFile(file);
  if (validationError) throw new Error(validationError);

  const endpoint = String(import.meta.env.VITE_DRIVE_UPLOAD_WEBAPP_URL || "").trim();
  if (!endpoint) {
    throw new Error(
      "Endpoint Google Drive belum diset. Isi VITE_DRIVE_UPLOAD_WEBAPP_URL di file .env."
    );
  }

  const health = await withTimeout(
    loadHealthByJsonp(endpoint),
    APPS_SCRIPT_TIMEOUT_MS,
    "Health check Apps Script timeout"
  );
  if (!health?.ok) {
    throw new Error(
      health?.error ||
        "Apps Script tidak siap. Cek akses folder Drive/Spreadsheet pada akun deployment."
    );
  }

  if (typeof onProgress === "function") onProgress(10);
  const base64 = await readFileAsBase64(file);
  if (typeof onProgress === "function") onProgress(40);

  const payload = {
    registrationId,
    clientToken: createClientToken(),
    participant: {
      fullName: participant?.fullName ?? "",
      email: participant?.email ?? "",
      phone: participant?.phone ?? "",
    },
    file: {
      name: file.name,
      type: file.type,
      size: file.size,
      base64,
    },
    submittedAt: new Date().toISOString(),
  };

  const requestUrl = `${endpoint}${endpoint.includes("?") ? "&" : "?"}_=${Date.now()}`;
  let response;
  try {
    response = await postAsTextPlainJson(requestUrl, payload);
  } catch {
    try {
      response = await postAsFormUrlEncoded(requestUrl, payload);
    } catch {
      if (typeof onProgress === "function") onProgress(65);
      await postAsNoCors(requestUrl, payload);
      const status = await pollStatusUntilFound(endpoint, payload.clientToken, registrationId);
      if (typeof onProgress === "function") onProgress(100);
      return {
        path: status.fileId || status.fileName || file.name,
        downloadUrl: status.fileUrl || "",
      };
    }
  }

  if (typeof onProgress === "function") onProgress(80);
  const result = await parseUploadResponse(response);
  if (!response.ok || !result?.ok) {
    throw new Error(result?.error || "Upload ke Google Drive gagal.");
  }

  if (typeof onProgress === "function") onProgress(100);
  return {
    path: result.fileId || result.fileName || file.name,
    downloadUrl: result.webViewLink || result.webContentLink || "",
  };
};
