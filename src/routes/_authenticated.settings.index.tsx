import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Panel } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { useProfile, useUpdateProfile } from "@/hooks/use-profile";

export const Route = createFileRoute("/_authenticated/settings/")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { name: "twitter:card", content: "summary" },
      { property: "og:type", content: "website" },
      { title: "Profile settings — SpendWise" },
      { name: "description", content: "Update the name shown across your SpendWise account." },
      { property: "og:title", content: "Profile settings — SpendWise" },
      { property: "og:description", content: "Manage your SpendWise profile details." },
    ],
  }),
  component: ProfileSettings,
});

function ProfileSettings() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();
  const [name, setName] = useState("");

  useEffect(() => {
    if (profile) setName(profile.name);
  }, [profile]);

  return (
    <Panel className="max-w-lg">
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          updateProfile.mutate(
            { name: name.trim() },
            {
              onSuccess: () => toast.success("Profile updated"),
              onError: () => toast.error("Couldn't save your changes. Please try again."),
            },
          );
        }}
      >
        <div>
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your name"
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" value={user?.email ?? ""} readOnly disabled className="mt-1.5" />
          <p className="mt-1 text-xs text-muted-foreground">
            Your email is managed by your sign-in method.
          </p>
        </div>
        <Button type="submit" size="sm" disabled={updateProfile.isPending}>
          {updateProfile.isPending ? "Saving…" : "Save changes"}
        </Button>
      </form>
    </Panel>
  );
}
