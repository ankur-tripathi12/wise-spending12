import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowLeftRight, ChartNoAxesColumn, Wallet, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

const description =
  "SpendWise helps you track income and expenses, set monthly budgets, import CSV transactions and understand your personal spending.";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "SpendWise — Personal finance tracking" },
      { name: "description", content: description },
      { property: "og:title", content: "SpendWise — Personal finance tracking" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://wise-spending12.lovable.app/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://wise-spending12.lovable.app/" }],
  }),
  component: HomePage,
});

const features = [
  {
    icon: ArrowLeftRight,
    title: "One place for income and expenses",
    body: "Record daily purchases and income in a single transaction ledger. Organise them by category, then search and filter when you need to find a payment.",
  },
  {
    icon: Wallet,
    title: "Monthly budgets, by category",
    body: "Set a spending limit for each category and follow how much you have used. See what remains and which budgets need attention.",
  },
  {
    icon: ChartNoAxesColumn,
    title: "A clearer view of your spending",
    body: "Compare monthly income and expenses, see where your money goes, and review insights about spending changes and unusual payments.",
  },
];

function HomePage() {
  const { session, loading } = useAuth();
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-5 sm:px-8">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-lg font-semibold"
            aria-label="SpendWise home"
          >
            <img src="/favicon.png" alt="" width={32} height={32} className="size-8 rounded-md" />
            SpendWise
          </Link>
          <nav aria-label="Account">
            {session ? (
              <Button asChild variant="outline">
                <Link to="/dashboard">
                  Open dashboard <ArrowRight className="size-4" />
                </Link>
              </Button>
            ) : (
              <Button asChild variant="ghost" disabled={loading}>
                <Link to="/auth/login">
                  Sign in <ArrowRight className="size-4" />
                </Link>
              </Button>
            )}
          </nav>
        </div>
      </header>

      <main>
        <section className="border-b border-border">
          <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
            <p className="mb-4 text-sm font-medium text-primary">
              Income. Expenses. A little more clarity.
            </p>
            <h1 className="max-w-xl text-3xl font-semibold leading-tight tracking-normal">
              SpendWise — Personal finance tracking
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">
              Keep track of what comes in, what goes out, and where it goes. SpendWise brings your
              transactions, monthly budgets and spending insights together, so you can make sense of
              your everyday money.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {session ? (
                <Button asChild>
                  <Link to="/dashboard">
                    Open your dashboard <ArrowRight className="size-4" />
                  </Link>
                </Button>
              ) : (
                <Button asChild>
                  <Link to="/auth/register">
                    Create an account <ArrowRight className="size-4" />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </section>

        <section
          className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-12"
          aria-labelledby="features-heading"
        >
          <h2 id="features-heading" className="text-xl font-semibold tracking-normal">
            Your day-to-day finances, in focus
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            For people managing their own spending and monthly budgets — whether you are starting
            with your first expense or bringing in a history of transactions.
          </p>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {features.map(({ icon: Icon, title, body }) => (
              <div key={title} className="border-t border-border pt-5">
                <Icon aria-hidden="true" className="mb-4 size-5 text-primary" />
                <h3 className="text-base font-semibold leading-snug tracking-normal">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-y border-border bg-surface" aria-labelledby="start-heading">
          <div className="mx-auto grid max-w-5xl gap-8 px-5 py-10 sm:px-8 sm:py-12 md:grid-cols-2">
            <div>
              <h2 id="start-heading" className="text-xl font-semibold tracking-normal">
                Start with what you already know
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Add an income or expense, choose a category, and review your monthly dashboard. Set
                a budget when you are ready to plan ahead.
              </p>
            </div>
            <div>
              <Upload aria-hidden="true" className="mb-3 size-5 text-primary" />
              <h3 className="text-base font-semibold tracking-normal">
                Bring your transaction history
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Import a CSV export, match its columns, and review the transactions before
                confirming. Your imported activity becomes part of the same ledger as the
                transactions you add yourself.
              </p>
            </div>
          </div>
        </section>
      </main>
      <footer className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-7 text-sm sm:px-8">
        <span className="text-muted-foreground">
          SpendWise · Personal finance &amp; spending intelligence
        </span>
        <Button asChild variant="link" className="px-0">
          <Link to={session ? "/dashboard" : "/auth/register"}>
            {session ? "Open dashboard" : "Create an account"} <ArrowRight className="size-4" />
          </Link>
        </Button>
      </footer>
    </div>
  );
}
