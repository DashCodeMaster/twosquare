import type { AnalysisPayload, AnalysisResponse, UnclearRequirement } from "./schema";

function normalizeForQuoteMatch(value: string) {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("en-US")
    .replace(/[\u2018\u2019\u02bc]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function verifyAnalysis(payload: AnalysisPayload, originalRequest: string): AnalysisResponse {
  const normalizedRequest = normalizeForQuoteMatch(originalRequest);
  const confirmed: AnalysisResponse["confirmed"] = [];
  const deliverables: AnalysisResponse["deliverables"] = [];
  const rejected: UnclearRequirement[] = [];
  const rejectedDeliverables: UnclearRequirement[] = [];

  for (const candidate of payload.confirmed) {
    const normalizedQuote = normalizeForQuoteMatch(candidate.sourceQuote);
    if (normalizedQuote && normalizedRequest.includes(normalizedQuote)) {
      confirmed.push({ ...candidate, verificationStatus: "verified" });
      continue;
    }

    rejected.push({
      phrase: candidate.sourceQuote || candidate.title,
      reason: "This item was proposed as confirmed, but its supporting quote could not be found verbatim in the original request.",
      clarification: `Review “${candidate.title}” with the client before treating it as agreed scope.`,
      question: `Can you confirm whether this is part of the project scope: ${candidate.title}?`,
    });
  }

  for (const candidate of payload.deliverables) {
    const normalizedQuote = normalizeForQuoteMatch(candidate.sourceQuote);
    if (normalizedQuote && normalizedRequest.includes(normalizedQuote)) {
      deliverables.push({ ...candidate, verificationStatus: "verified" });
      continue;
    }

    rejectedDeliverables.push({
      phrase: candidate.sourceQuote || candidate.title,
      reason: "This proposed deliverable did not include a supporting quote found in the original request, so it was not added to the checklist.",
      clarification: `Review whether “${candidate.title}” is actually part of the agreed project scope.`,
      question: `Did you intend to include this deliverable: ${candidate.title}?`,
    });
  }

  const confirmedScope = confirmed.length
    ? confirmed.map((item) => `- ${item.title}: ${item.description}\n  Source: “${item.sourceQuote}”`).join("\n")
    : "No requirements passed exact-quote verification. Confirm the project scope with the client.";
  const verifiedDeliverables = deliverables.length
    ? deliverables.map((item) => `- ${item.title}: ${item.description}`).join("\n")
    : "To be confirmed";

  return {
    ...payload,
    originalRequest,
    confirmed,
    deliverables,
    unclear: [...payload.unclear, ...rejected, ...rejectedDeliverables],
    brief: {
      ...payload.brief,
      confirmedScope,
      deliverables: verifiedDeliverables,
    },
    verification: {
      totalCandidates: payload.confirmed.length,
      verified: confirmed.length,
      rejected: rejected.length,
      totalDeliverableCandidates: payload.deliverables.length,
      verifiedDeliverables: deliverables.length,
      rejectedDeliverables: rejectedDeliverables.length,
    },
  };
}
