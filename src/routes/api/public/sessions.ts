import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";

const SessionMode = z.enum([
  "pratica",
  "simulado",
  "inatro",
  "contra_tempo",
  "erros",
  "favoritos",
  "aleatorio",
]);

const SessionSummary = z.object({
  id: z.uuid(),
  mode: SessionMode,
  totalQuestions: z.number().int().min(1).max(100),
  correctCount: z.number().int().min(0).max(100),
  wrongCount: z.number().int().min(0).max(100),
  skippedCount: z.number().int().min(0).max(100),
  secondsSpent: z.number().int().min(0).max(86_400),
});

export const Route = createFileRoute("/api/public/sessions")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "saveStudySession",
        summary: "Save one completed study session to the signed-in learner account",
        input: SessionSummary,
        output: z.object({ id: z.uuid(), scorePercent: z.number(), completedAt: z.iso.datetime({ offset: true }) }),
        handler: async ({ input, userId, supabase }) => {
          if (input.correctCount + input.wrongCount + input.skippedCount !== input.totalQuestions) {
            throw apiError(400, "Session question counts do not add up");
          }

          const completedAt = new Date().toISOString();
          const scorePercent = Number(((input.correctCount / input.totalQuestions) * 100).toFixed(2));
          const { error } = await supabase.from("quiz_sessions").upsert(
            {
              id: input.id,
              user_id: userId,
              mode: input.mode,
              total_questions: input.totalQuestions,
              correct_count: input.correctCount,
              wrong_count: input.wrongCount,
              skipped_count: input.skippedCount,
              score_percent: scorePercent,
              seconds_spent: input.secondsSpent,
              completed_at: completedAt,
            },
            { onConflict: "id" },
          );
          if (error) throw error;
          return { id: input.id, scorePercent, completedAt };
        },
      }),
      apiGet({
        name: "getMyStudyProgress",
        summary: "Read recent study sessions for the signed-in learner",
        output: z.object({
          totalSessions: z.number().int(),
          recentSessions: z.array(
            z.object({
              id: z.uuid(),
              mode: z.string(),
              totalQuestions: z.number().int(),
              correctCount: z.number().int(),
              scorePercent: z.number(),
              secondsSpent: z.number().int(),
              completedAt: z.iso.datetime({ offset: true }).nullable(),
            }),
          ),
        }),
        handler: async ({ userId, supabase }) => {
          const [countResult, sessionsResult] = await Promise.all([
            supabase.from("quiz_sessions").select("id", { count: "exact", head: true }).eq("user_id", userId),
            supabase
              .from("quiz_sessions")
              .select("id,mode,total_questions,correct_count,score_percent,seconds_spent,completed_at")
              .eq("user_id", userId)
              .order("completed_at", { ascending: false, nullsFirst: false })
              .limit(10),
          ]);

          if (countResult.error) throw countResult.error;
          if (sessionsResult.error) throw sessionsResult.error;

          return {
            totalSessions: countResult.count ?? 0,
            recentSessions: (sessionsResult.data ?? []).map((session) => ({
              id: session.id,
              mode: session.mode,
              totalQuestions: session.total_questions,
              correctCount: session.correct_count,
              scorePercent: session.score_percent,
              secondsSpent: session.seconds_spent,
              completedAt: session.completed_at,
            })),
          };
        },
      }),
    ),
  },
});