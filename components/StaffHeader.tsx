import { ArrowLeft, ArrowRight, Info } from "lucide-react";
import Link from "next/link";

export default function StaffHeader({ title, switchHref, switchLabel, children }: {
  title: string;
  switchHref: string;
  switchLabel: string;
  children?: React.ReactNode;
}) {
  return (
    <>
      <p className="flex items-center justify-center gap-2 px-4 py-2 text-center text-xs font-medium text-primary-hover">
        <Info className="size-4 shrink-0" aria-hidden="true" /> Demo Mode — stored in this browser only. Do not enter real patient details.
      </p>
      <header className="container-page">
        <div className="liquid-glass flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4 sm:px-6">
          <div>
            <Link href="/" className="inline-flex min-h-8 items-center gap-1 text-sm hover:text-primary-hover">
              <ArrowLeft className="size-4" aria-hidden="true" /> Back to Clinic Site
            </Link>
            <h1 className="text-xl font-bold sm:text-2xl">{title}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {children}
            <Link href={switchHref} className="btn liquid-btn min-h-11 text-sm">
              {switchLabel} <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
