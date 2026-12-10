import { z } from "zod";
import { httpUrl } from "@/lib/validation";

export const materialSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("link"),
    title: z.string({ error: "Dê um título." }).trim().min(2, "Dê um título.").max(160),
    url: httpUrl(),
  }),
  z.object({
    kind: z.literal("recording"),
    title: z.string({ error: "Dê um título." }).trim().min(2, "Dê um título.").max(160),
    url: httpUrl("Cole o link da gravação (YouTube, Drive, Vimeo…)."),
  }),
  z.object({
    kind: z.literal("file"),
    title: z.string({ error: "Dê um título." }).trim().min(2, "Dê um título.").max(160),
  }),
]);
