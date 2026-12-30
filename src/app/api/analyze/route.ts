import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  analyzeProjectRequest,
  GeminiConfigurationError,
  GeminiResponseError,
} from "@/lib/gemini";
import { verifyAnalysis } from "@/lib/verifier";

export const runtime = "nodejs";
export const maxDuration = 60;

const MIN_REQUEST_LENGTH = 20;
const MAX_REQUEST_LENGTH = 30_000;
const MAX_BODY_BYTES = 256_000;

function errorResponse(status: number, code: string, message: string, retryable = false) {
  return NextResponse.json({ error: { code, message, retryable } }, { status });
}

function errorStatus(error: unknown): number | undefined {
  if (!error || typeof error !== "object") return undefined;
  if ("status" in error && typeof error.status === "number") return error.status;
  if ("code" in error && typeof error.code === "number") return error.code;
  return undefined;
}

export async function POST(request: Request) {
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  const reader = request.body?.getReader();
  if (!reader) return errorResponse(400, "invalid_json", "The request could not be read. Please try again.");

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        await reader.cancel();
        return errorResponse(413, "request_too_large", "That request is too large. Please shorten it and try again.");
      }
      chunks.push(value);
    }
  } catch {
    return errorResponse(400, "invalid_request", "The request upload was interrupted. Please try again.");
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let body: unknown;
  try {
    body = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return errorResponse(400, "invalid_json", "The request could not be read. Please try again.");
  }

  if (!body || typeof body !== "object" || !("request" in body) || typeof body.request !== "string") {
    return errorResponse(400, "invalid_request", "Enter a client project request to analyse.");
  }

  const originalRequest = body.request;
  if (originalRequest.trim().length < MIN_REQUEST_LENGTH) {
    return errorResponse(400, "request_too_short", `Add at least ${MIN_REQUEST_LENGTH} characters so there is enough project context to review.`);
  }
  if (originalRequest.length > MAX_REQUEST_LENGTH) {
    return errorResponse(413, "request_too_long", `Requests must be ${MAX_REQUEST_LENGTH.toLocaleString()} characters or fewer. Please shorten it and try again.`);
  }

  try {
    const payload = await analyzeProjectRequest(originalRequest);
    const analysis = verifyAnalysis(payload, originalRequest);
    return NextResponse.json({ analysis });
  } catch (error) {
    if (error instanceof GeminiConfigurationError) {
      return errorResponse(503, "service_not_configured", "AI analysis is not configured yet. Add the Gemini API key to the server environment and try again.");
    }
    if (error instanceof GeminiResponseError || error instanceof ZodError) {
      return errorResponse(502, "invalid_model_response", "The analysis service returned an incomplete result. Please retry the request.", true);
    }

    const status = errorStatus(error);
    if (status === 429) {
      return errorResponse(429, "rate_limited", "The analysis service is busy. Please wait a moment and retry.", true);
    }
    if (status === 401 || status === 403) {
      return errorResponse(503, "service_unavailable", "The analysis service could not authorize this request. Please check the server configuration.");
    }

    const name = error instanceof Error ? error.name : "";
    if (name === "TimeoutError" || name === "AbortError") {
      return errorResponse(504, "analysis_timeout", "This request took too long to analyse. Please retry, or try a shorter request.", true);
    }

    return errorResponse(502, "analysis_failed", "The analysis could not be completed. Check your connection and try again.", true);
  }
}
