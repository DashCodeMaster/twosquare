import { z } from "zod";

const text = (maximum = 1200) => z.string().trim().min(1).max(maximum);

export const RequirementCategorySchema = z.enum([
  "Features",
  "Deliverables",
  "Design",
  "Content",
  "Timeline",
  "Responsibilities",
  "Technical requirements",
  "Other",
]);

export const AnalysisPayloadSchema = z.object({
  summary: text(1600),
  confirmed: z.array(z.object({
    title: text(180),
    description: text(900),
    sourceQuote: text(1200),
    category: RequirementCategorySchema,
  }).strict()).max(40),
  unclear: z.array(z.object({
    phrase: text(220),
    reason: text(700),
    clarification: text(700),
    question: text(500),
  }).strict()).max(30),
  missing: z.array(z.object({
    field: text(180),
    reason: text(700),
    question: text(500),
  }).strict()).max(30),
  deliverables: z.array(z.object({
    title: text(180),
    description: text(700),
    sourceQuote: text(1200),
  }).strict()).max(40),
  questions: z.array(z.object({
    question: text(500),
    priority: z.enum(["High", "Medium", "Low"]),
    relatedTo: text(120),
  }).strict()).max(30),
  brief: z.object({
    projectOverview: text(2200),
    confirmedScope: text(3000),
    deliverables: text(2500),
    designRequirements: text(1800),
    contentRequirements: text(1800),
    timeline: text(1200),
    clientResponsibilities: text(1800),
    pendingDecisions: text(2200),
    acceptanceCriteria: text(1800),
    openQuestions: text(2200),
  }).strict(),
}).strict();

export const AnalysisResponseSchema = AnalysisPayloadSchema.extend({
  originalRequest: z.string(),
  confirmed: z.array(AnalysisPayloadSchema.shape.confirmed.element.extend({
    verificationStatus: z.literal("verified"),
  })),
  deliverables: z.array(AnalysisPayloadSchema.shape.deliverables.element.extend({
    verificationStatus: z.literal("verified"),
  })),
  verification: z.object({
    totalCandidates: z.number().int().nonnegative(),
    verified: z.number().int().nonnegative(),
    rejected: z.number().int().nonnegative(),
    totalDeliverableCandidates: z.number().int().nonnegative(),
    verifiedDeliverables: z.number().int().nonnegative(),
    rejectedDeliverables: z.number().int().nonnegative(),
  }).strict(),
});

export type AnalysisPayload = z.infer<typeof AnalysisPayloadSchema>;
export type ConfirmedRequirement = AnalysisPayload["confirmed"][number] & {
  verificationStatus: "verified";
};
export type VerifiedDeliverable = AnalysisPayload["deliverables"][number] & {
  verificationStatus: "verified";
};
export type UnclearRequirement = AnalysisPayload["unclear"][number];
export type AnalysisResponse = z.infer<typeof AnalysisResponseSchema>;
