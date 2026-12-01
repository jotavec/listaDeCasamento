import type { ReactNode } from "react";

export default function WeddingTemplate({ children }: { children: ReactNode }) {
  return <div className="wedding-page-enter">{children}</div>;
}
