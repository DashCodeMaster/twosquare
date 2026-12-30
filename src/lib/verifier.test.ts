import assert from "node:assert/strict";
import test from "node:test";
import { AnalysisResponseSchema, type AnalysisPayload } from "./schema";
import { verifyAnalysis } from "./verifier";

const emptyBrief: AnalysisPayload["brief"] = {
  projectOverview: "To be confirmed",
  confirmedScope: "To be confirmed",
  deliverables: "To be confirmed",
  designRequirements: "To be confirmed",
  contentRequirements: "To be confirmed",
  timeline: "To be confirmed",
  clientResponsibilities: "To be confirmed",
  pendingDecisions: "To be confirmed",
  acceptanceCriteria: "To be confirmed",
  openQuestions: "To be confirmed",
};

function payload(confirmed: AnalysisPayload["confirmed"]): AnalysisPayload {
  return {
    summary: "Project analysis.",
    confirmed,
    unclear: [],
    missing: [],
    deliverables: [],
    questions: [],
    brief: emptyBrief,
  };
}

test("verifies exact quotes while ignoring case, punctuation, and whitespace differences", () => {
  const result = verifyAnalysis(payload([{
    title: "Menu page",
    description: "Create a menu page.",
    sourceQuote: "we NEED a menu-page",
    category: "Features",
  }]), "We need a menu page.");

  assert.equal(result.confirmed.length, 1);
  assert.equal(result.confirmed[0].verificationStatus, "verified");
  assert.equal(AnalysisResponseSchema.safeParse(result).success, true);
  assert.deepEqual(result.verification, {
    totalCandidates: 1,
    verified: 1,
    rejected: 0,
    totalDeliverableCandidates: 0,
    verifiedDeliverables: 0,
    rejectedDeliverables: 0,
  });
});

test("moves a requirement with fabricated evidence into unclear review", () => {
  const result = verifyAnalysis(payload([{
    title: "Online payment",
    description: "Accept payments online.",
    sourceQuote: "The client requires online payments",
    category: "Features",
  }]), "We need a bakery website with a menu page.");

  assert.equal(result.confirmed.length, 0);
  assert.equal(result.unclear.length, 1);
  assert.match(result.unclear[0].reason, /could not be found verbatim/i);
  assert.deepEqual(result.verification, {
    totalCandidates: 1,
    verified: 0,
    rejected: 1,
    totalDeliverableCandidates: 0,
    verifiedDeliverables: 0,
    rejectedDeliverables: 0,
  });
});

test("keeps only deliverables whose supporting quote exists in the request", () => {
  const result = verifyAnalysis({
    ...payload([]),
    deliverables: [
      { title: "Menu page", description: "Create a menu page.", sourceQuote: "Need a MENU page" },
      { title: "Online payment", description: "Add payments.", sourceQuote: "Include online payments" },
    ],
  }, "We need a menu page.");

  assert.equal(result.deliverables.length, 1);
  assert.equal(result.deliverables[0].verificationStatus, "verified");
  assert.equal(result.unclear.length, 1);
  assert.equal(result.verification.rejectedDeliverables, 1);
  assert.equal(result.brief.deliverables, "- Menu page: Create a menu page.");
});
