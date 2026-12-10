import type { PostKind } from "@/db/schema";

export const POST_KINDS: {
  value: PostKind;
  label: string;
  tone: "iris" | "orchid" | "gold" | "neutral";
}[] = [
  { value: "insight", label: "Insight", tone: "iris" },
  { value: "oportunidade", label: "Oportunidade", tone: "gold" },
  { value: "linkedin", label: "Troca de LinkedIn", tone: "orchid" },
  { value: "duvida", label: "Dúvida", tone: "neutral" },
];

export const kindInfo = (kind: PostKind) => POST_KINDS.find((k) => k.value === kind)!;

export function parseKind(value: unknown): PostKind | null {
  return POST_KINDS.some((k) => k.value === value) ? (value as PostKind) : null;
}
