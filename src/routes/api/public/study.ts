import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

const Category = z.object({
  id: z.uuid(),
  slug: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  icon: z.string(),
  sortOrder: z.number().int(),
});

const Question = z.object({
  id: z.uuid(),
  questionText: z.string(),
  optionA: z.string(),
  optionB: z.string(),
  optionC: z.string(),
  optionD: z.string(),
  correctAnswer: z.string().regex(/^[A-D]$/),
  explanation: z.string(),
  tip: z.string().nullable(),
  difficulty: z.enum(["facil", "medio", "dificil"]),
  source: z.enum(["PDF", "AUTHORED"]),
  sourceDocument: z.string().nullable(),
  categoryId: z.uuid().nullable(),
  imageUrl: z.string().nullable(),
  legalReference: z.string().nullable(),
  isVerified: z.boolean(),
});

export const Route = createFileRoute("/api/public/study")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getStudyContent",
        summary: "Read published questions and study categories",
        public: true,
        input: z.object({
          categoryId: z.uuid().optional(),
          offset: z.number().int().min(0).max(10_000).default(0),
          limit: z.number().int().min(1).max(100).default(50),
        }),
        output: z.object({
          categories: z.array(Category),
          questions: z.array(Question),
          totalQuestions: z.number().int(),
        }),
        handler: async ({ input, supabase }) => {
          const [categoryResult, questionResult] = await Promise.all([
            supabase
              .from("categories")
              .select("id,slug,name,description,icon,sort_order")
              .order("sort_order", { ascending: true }),
            (() => {
              let query = supabase
                .from("questions")
                .select(
                  "id,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,tip,difficulty,source,source_document,category_id,image_url,legal_reference,is_verified",
                  { count: "exact" },
                )
                .eq("is_published", true)
                .order("id", { ascending: true });
              if (input.categoryId) query = query.eq("category_id", input.categoryId);
              return query.range(input.offset, input.offset + input.limit - 1);
            })(),
          ]);

          if (categoryResult.error) throw categoryResult.error;
          if (questionResult.error) throw questionResult.error;

          return {
            categories: (categoryResult.data ?? []).map((category) => ({
              id: category.id,
              slug: category.slug,
              name: category.name,
              description: category.description,
              icon: category.icon,
              sortOrder: category.sort_order,
            })),
            questions: (questionResult.data ?? []).map((question) => ({
              id: question.id,
              questionText: question.question_text,
              optionA: question.option_a,
              optionB: question.option_b,
              optionC: question.option_c,
              optionD: question.option_d,
              correctAnswer: question.correct_answer,
              explanation: question.explanation,
              tip: question.tip,
              difficulty: question.difficulty,
              source: question.source,
              sourceDocument: question.source_document,
              categoryId: question.category_id,
              imageUrl: question.image_url,
              legalReference: question.legal_reference,
              isVerified: question.is_verified,
            })),
            totalQuestions: questionResult.count ?? questionResult.data?.length ?? 0,
          };
        },
      }),
    ),
  },
});