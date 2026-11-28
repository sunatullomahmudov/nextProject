import type { ReactNode } from "react";
import { LayoutList } from "lucide-react";

export const authInputClass =
  "w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 aria-invalid:border-destructive";

export const authSubmitClass =
  "w-full cursor-pointer rounded-lg bg-orange-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 disabled:cursor-wait disabled:opacity-60";

export default function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-muted/50 px-4 py-8 sm:py-12">
      <section aria-labelledby="auth-title" className="w-full max-w-md rounded-2xl border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
        <div aria-hidden="true" className="grid size-11 place-items-center rounded-xl bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200">
          <LayoutList className="size-5" />
        </div>
        <h1 id="auth-title" className="mt-4 text-2xl font-semibold tracking-tight">{title}</h1>
        {children}
      </section>
    </main>
  );
}
