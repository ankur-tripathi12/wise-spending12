import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Panel } from "@/components/layout/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { CURRENCIES } from "@/lib/format";
import { useProfile, useUpdateProfile } from "@/hooks/use-profile";

export const Route = createFileRoute("/_authenticated/settings/preferences")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { name: "twitter:card", content: "summary" },
      { property: "og:type", content: "website" },
      { title: "Preferences — SpendWise" },
      {
        name: "description",
        content: "Choose the currency used for every figure across SpendWise.",
      },
      { property: "og:title", content: "Preferences — SpendWise" },
      { property: "og:description", content: "Currency and account preferences for SpendWise." },
    ],
  }),
  component: PreferencesSettings,
});

function PreferencesSettings() {
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();

  return (
    <Panel className="max-w-lg space-y-4">
      <div>
        <Label>Currency</Label>
        <Select
          value={profile?.currency ?? "INR"}
          onValueChange={(currency) =>
            updateProfile.mutate(
              { currency },
              {
                onSuccess: () => toast.success("Currency updated"),
                onError: () => toast.error("Couldn't save your changes. Please try again."),
              },
            )
          }
        >
          <SelectTrigger className="mt-1.5">
            <SelectValue placeholder="Select currency" />
          </SelectTrigger>
          <SelectContent>
            {CURRENCIES.map((currency) => (
              <SelectItem key={currency.code} value={currency.code}>
                {currency.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="mt-1 text-xs text-muted-foreground">
          Used for every amount, chart and budget in the app.
        </p>
      </div>
    </Panel>
  );
}
