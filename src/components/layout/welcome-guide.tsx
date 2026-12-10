import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  ChartNoAxesColumn,
  CircleHelp,
  LayoutDashboard,
  Lightbulb,
  Upload,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/hooks/use-auth";

interface GuideStep {
  icon: LucideIcon;
  title: string;
  body: string;
  to: string;
  cta: string;
}

const STEPS: GuideStep[] = [
  {
    icon: LayoutDashboard,
    title: "Welcome to SpendWise",
    body: "SpendWise helps you track what comes in and goes out, see where it goes, and act on it. Your Dashboard summarises the selected month: income, expenses, savings and what needs attention. Switch months from the selector at the top.",
    to: "/dashboard",
    cta: "Open Dashboard",
  },
  {
    icon: ArrowLeftRight,
    title: "1. Record transactions",
    body: "Use Add transaction to log income or an expense in seconds — type, amount, category, and you're done. Search, filter and sort everything on the Transactions page.",
    to: "/transactions",
    cta: "Go to Transactions",
  },
  {
    icon: Upload,
    title: "2. Or import a bank statement",
    body: "Already have history? Upload a CSV, match its columns, review the rows, and confirm. Nothing is saved until you approve it.",
    to: "/import",
    cta: "Go to Import",
  },
  {
    icon: Wallet,
    title: "3. Set monthly budgets",
    body: "Give each spending category a monthly limit. SpendWise shows how much is used and warns you before you go over.",
    to: "/budgets",
    cta: "Go to Budgets",
  },
  {
    icon: ChartNoAxesColumn,
    title: "4. Understand your spending",
    body: "Analytics compares this month with last month fairly — same number of days — and breaks spending down by category, day and largest payments.",
    to: "/analytics",
    cta: "Go to Analytics",
  },
  {
    icon: Lightbulb,
    title: "5. Act on insights",
    body: "Insights point out what changed: unusual payments, categories growing fast, and where the month is heading. Reopen this guide any time from the ? button at the top.",
    to: "/insights",
    cta: "Go to Insights",
  },
];

const storageKey = (userId: string) => `spendwise.guide.seen.${userId}`;

export function WelcomeGuide() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!user) return;
    if (window.localStorage.getItem(storageKey(user.id)) !== "1") {
      setStep(0);
      setOpen(true);
    }
  }, [user]);

  const close = () => {
    if (user) window.localStorage.setItem(storageKey(user.id), "1");
    setOpen(false);
  };

  const current = STEPS[step] ?? STEPS[0];
  if (!current) return null;
  const Icon = current.icon;
  const isLast = step === STEPS.length - 1;

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Open guide"
        className="size-8"
        onClick={() => {
          setStep(0);
          setOpen(true);
        }}
      >
        <CircleHelp className="size-4" />
      </Button>
      <Dialog open={open} onOpenChange={(o) => (o ? setOpen(true) : close())}>
        <DialogContent className="max-w-md">
          <div className="flex size-10 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Icon className="size-5" />
          </div>
          <DialogTitle>{current.title}</DialogTitle>
          <DialogDescription className="leading-relaxed">{current.body}</DialogDescription>
          <div
            className="flex items-center gap-1.5"
            aria-label={`Step ${step + 1} of ${STEPS.length}`}
          >
            {STEPS.map((s, i) => (
              <span
                key={s.title}
                className={`h-1.5 rounded-full transition-all ${i === step ? "w-5 bg-primary" : "w-1.5 bg-border"}`}
              />
            ))}
          </div>
          <DialogFooter className="flex-row flex-wrap items-center justify-between gap-2 sm:justify-between">
            <Button
              variant="link"
              size="sm"
              className="px-0 text-muted-foreground"
              onClick={() => {
                void navigate({ to: current.to });
                close();
              }}
            >
              {current.cta}
            </Button>
            <div className="flex gap-2">
              {step > 0 ? (
                <Button variant="outline" size="sm" onClick={() => setStep(step - 1)}>
                  Back
                </Button>
              ) : (
                <Button variant="ghost" size="sm" onClick={close}>
                  Skip
                </Button>
              )}
              <Button size="sm" onClick={() => (isLast ? close() : setStep(step + 1))}>
                {isLast ? "Get started" : "Next"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
