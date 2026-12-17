import { SignIn, SignUp } from "@clerk/react";
import { CheckCircle2 } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";

const PERKS = ["Śledzenie statusu zamówień", "Płatność przelewem lub przy odbiorze", "Projekt gotowy nawet w 48h"];

export default function AuthPage({ mode }: { mode: "sign-in" | "sign-up" }) {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-2 lg:py-20">
        <div className="hidden flex-col justify-center lg:flex">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-sky-400">Konto klienta</p>
          <h1 className="mt-4 text-5xl font-bold leading-tight">
            {mode === "sign-in" ? "Witaj ponownie." : "Twoja microstrona zaczyna się tutaj."}
          </h1>
          <ul className="mt-8 space-y-3 text-slate-300">
            {PERKS.map((p) => (
              <li key={p} className="flex items-center gap-3"><CheckCircle2 className="size-5 text-emerald-400" />{p}</li>
            ))}
          </ul>
        </div>
        <div className="flex items-center justify-center" data-testid={`${mode}-widget`}>
          {mode === "sign-in" ? (
            <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" withSignUp />
          ) : (
            <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" />
          )}
        </div>
      </div>
    </div>
  );
}
