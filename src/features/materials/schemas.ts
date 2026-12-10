import { z } from "zod";
import { httpUrl } from "@/lib/validation";
import { isMeetRoomLink } from "./video";

export const materialSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("link"),
    title: z.string({ error: "Dê um título." }).trim().min(2, "Dê um título.").max(160),
    url: httpUrl(),
  }),
  z.object({
    kind: z.literal("recording"),
    title: z.string({ error: "Dê um título." }).trim().min(2, "Dê um título.").max(160),
    url: httpUrl("Cole o link da gravação (Google Drive, YouTube, Vimeo…).").refine(
      (url) => !isMeetRoomLink(url),
      "Esse é o link da sala do Meet. A gravação fica no Google Drive, na pasta “Meet Recordings”: cole o link do vídeo de lá.",
    ),
  }),
  z.object({
    kind: z.literal("file"),
    title: z.string({ error: "Dê um título." }).trim().min(2, "Dê um título.").max(160),
  }),
]);
