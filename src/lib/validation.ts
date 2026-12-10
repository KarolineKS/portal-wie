import { z } from "zod";

/** URL http(s). Bloqueia `javascript:` e outros esquemas em links clicáveis. */
export const httpUrl = (message = "Cole um link válido (com https://).") =>
  z.url({ protocol: /^https?$/, error: message });
