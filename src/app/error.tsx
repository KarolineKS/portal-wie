"use client";

import { RecoveryPage } from "@/components/ui/recovery-page";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return <RecoveryPage retry={retry} />;
}
