import type { QuestionReportText } from "../types";

type Opportunity = readonly [title: string, observation: string];
type Steps = readonly [string, string, string];

/**
 * One question's report wording, in a fixed order so every language supplies
 * every part: the strength shown for an A answer and for a B answer, the
 * opportunity (title, what the answer indicates) for B, C and D, why it
 * matters for a process answer (B, C) and for a visibility gap (D), then the
 * better-process steps for each.
 */
export function q(
  strengthA: string,
  strengthB: string,
  B: Opportunity,
  C: Opportunity,
  D: Opportunity,
  whyProcess: string,
  whyVisibility: string,
  stepsProcess: Steps,
  stepsVisibility: Steps,
): QuestionReportText {
  const opportunity = ([title, observation]: Opportunity) => ({ title, observation });
  return {
    strengths: { A: strengthA, B: strengthB },
    opportunities: { B: opportunity(B), C: opportunity(C), D: opportunity(D) },
    why: { process: whyProcess, visibility: whyVisibility },
    steps: { process: stepsProcess, visibility: stepsVisibility },
  };
}
