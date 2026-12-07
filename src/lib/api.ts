import type { CustomizedResume, CustomizeResult } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

function detailFromError(payload: unknown, fallback: string): string {
  if (payload && typeof payload === "object" && "detail" in payload) {
    const detail = (payload as { detail: unknown }).detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      return detail
        .map((item) =>
          typeof item === "object" && item && "msg" in item
            ? String((item as { msg: unknown }).msg)
            : String(item)
        )
        .join("; ");
    }
  }
  return fallback;
}

export async function customizeResume(
  jd: string,
  file: File
): Promise<CustomizeResult> {
  const form = new FormData();
  form.append("jd", jd);
  form.append("resume", file);

  const res = await fetch(`${API_URL}/api/customize`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    let payload: unknown = null;
    try {
      payload = await res.json();
    } catch {
      /* ignore */
    }
    throw new Error(detailFromError(payload, `Request failed (${res.status})`));
  }

  return res.json();
}

export type StreamHandlers = {
  onToken?: (text: string) => void;
  onMeta?: (meta: { original_text: string }) => void;
  onResult?: (result: CustomizeResult) => void;
  onError?: (message: string) => void;
};

export async function customizeResumeStream(
  jd: string,
  file: File,
  handlers: StreamHandlers
): Promise<CustomizeResult> {
  const form = new FormData();
  form.append("jd", jd);
  form.append("resume", file);

  const res = await fetch(`${API_URL}/api/customize/stream`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    let payload: unknown = null;
    try {
      payload = await res.json();
    } catch {
      /* ignore */
    }
    throw new Error(detailFromError(payload, `Request failed (${res.status})`));
  }

  if (!res.body) {
    throw new Error("No response stream from server.");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let finalResult: CustomizeResult | null = null;
  let streamError: string | null = null;

  const processBlock = (block: string) => {
    const lines = block.split("\n");
    let event = "message";
    const dataLines: string[] = [];
    for (const line of lines) {
      if (line.startsWith("event:")) {
        event = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trim());
      }
    }
    if (!dataLines.length) return;
    const raw = dataLines.join("\n");
    try {
      const data = JSON.parse(raw) as Record<string, unknown>;
      if (event === "token" && typeof data.text === "string") {
        handlers.onToken?.(data.text);
      } else if (event === "meta" && typeof data.original_text === "string") {
        handlers.onMeta?.({ original_text: data.original_text });
      } else if (event === "result" && data.resume) {
        finalResult = data as unknown as CustomizeResult;
        handlers.onResult?.(finalResult);
      } else if (event === "error") {
        streamError =
          typeof data.detail === "string"
            ? data.detail
            : "Stream failed. Please try again.";
        handlers.onError?.(streamError);
      }
    } catch {
      /* ignore partial parse */
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() || "";
    for (const part of parts) {
      if (part.trim()) processBlock(part);
    }
  }
  if (buffer.trim()) processBlock(buffer);

  if (streamError) throw new Error(streamError);
  if (!finalResult) {
    throw new Error("Stream ended without a result. Please try again.");
  }
  return finalResult;
}

export async function generateCoverLetter(
  jd: string,
  resumeText: string,
  customizedSummary?: string
): Promise<string> {
  const res = await fetch(`${API_URL}/api/cover-letter`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jd,
      resume_text: resumeText,
      customized_summary: customizedSummary || null,
    }),
  });

  if (!res.ok) {
    let payload: unknown = null;
    try {
      payload = await res.json();
    } catch {
      /* ignore */
    }
    throw new Error(detailFromError(payload, `Request failed (${res.status})`));
  }

  const data = (await res.json()) as { cover_letter: string };
  return data.cover_letter;
}

export async function downloadResumePdf(
  resume: CustomizedResume,
  candidateName = "Customized Resume"
): Promise<Blob> {
  const res = await fetch(`${API_URL}/api/download`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resume, candidate_name: candidateName }),
  });

  if (!res.ok) {
    let payload: unknown = null;
    try {
      payload = await res.json();
    } catch {
      /* ignore */
    }
    throw new Error(detailFromError(payload, `Download failed (${res.status})`));
  }

  return res.blob();
}

export async function downloadCoverLetterPdf(
  coverLetter: string,
  candidateName = "Cover Letter"
): Promise<Blob> {
  const res = await fetch(`${API_URL}/api/download/cover-letter`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      cover_letter: coverLetter,
      candidate_name: candidateName,
    }),
  });

  if (!res.ok) {
    let payload: unknown = null;
    try {
      payload = await res.json();
    } catch {
      /* ignore */
    }
    throw new Error(detailFromError(payload, `Download failed (${res.status})`));
  }

  return res.blob();
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
