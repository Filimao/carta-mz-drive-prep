// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface GetMyStudyProgressOutput {
  totalSessions: number;
  recentSessions: {
    id: string;
    mode: string;
    totalQuestions: number;
    correctCount: number;
    scorePercent: number;
    secondsSpent: number;
    completedAt: string | null;
  }[];
}
/** Read recent study sessions for the signed-in learner */
export function getMyStudyProgress(): Promise<GetMyStudyProgressOutput> {
  return api.get<GetMyStudyProgressOutput>(`/api/public/sessions`);
}

export interface GetStudyContentInput {
  categoryId?: string;
  offset?: number;
  limit?: number;
}
export interface GetStudyContentOutput {
  categories: {
    id: string;
    slug: string;
    name: string;
    description: string | null;
    icon: string;
    sortOrder: number;
  }[];
  questions: {
    id: string;
    questionText: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctAnswer: string;
    explanation: string;
    tip: string | null;
    difficulty: "facil" | "medio" | "dificil" | "__unknown__";
    source: "PDF" | "AUTHORED" | "__unknown__";
    sourceDocument: string | null;
    categoryId: string | null;
    imageUrl: string | null;
    legalReference: string | null;
    isVerified: boolean;
  }[];
  totalQuestions: number;
}
/** Read published questions and study categories */
export function getStudyContent(input: GetStudyContentInput = {}): Promise<GetStudyContentOutput> {
  return api.get<GetStudyContentOutput>(`/api/public/study` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"questions":{"items":{"props":{"difficulty":{"enum":["facil","medio","dificil"]},"source":{"enum":["PDF","AUTHORED"]}}}}}}) as GetStudyContentOutput);
}

export interface SaveStudySessionInput {
  id: string;
  mode: "pratica" | "simulado" | "inatro" | "contra_tempo" | "erros" | "favoritos" | "aleatorio";
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  secondsSpent: number;
}
export interface SaveStudySessionOutput {
  id: string;
  scorePercent: number;
  completedAt: string;
}
/** Save one completed study session to the signed-in learner account */
export function saveStudySession(input: SaveStudySessionInput): Promise<SaveStudySessionOutput> {
  return api.post<SaveStudySessionOutput>(`/api/public/sessions`, input);
}
