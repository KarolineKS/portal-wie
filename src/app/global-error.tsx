"use client";

import "./globals.css";
import { RecoveryPage } from "@/components/ui/recovery-page";

export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="pt-BR">
      <body>
        <RecoveryPage retry={retry} />
      </body>
    </html>
  );
}
