import { Label } from "@radix-ui/react-label";
import { useFetcher, useLoaderData } from "react-router";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import type { Route } from "./+types/change-email";
import { createClient } from "~/lib/server";

export async function loader({ request }: Route.LoaderArgs) {
  const { supabase } = createClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Response("Unauthorized", { status: 401 });
  }

  return { email: user.email };
}
export async function action({ request }: Route.ActionArgs) {
  const { supabase } = createClient(request);

  const formData = await request.formData();
  const newEmail = (formData.get("new-email") as string).trim();

  const { error } = await supabase.auth.updateUser({
    email: newEmail,
  });

  if (error) {
    return {
      error: error instanceof Error ? error.message : "An error occurred",
    };
  }

  return { success: true };
}

export default function ChangeEmail() {
  const { email } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();

  const error = fetcher.data?.error;
  const success = fetcher.data?.success;
  const loading = fetcher.state === "submitting";

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Change Email</CardTitle>
              <CardDescription>
                Enter your new email below to update your account
              </CardDescription>
            </CardHeader>
            <CardContent>
              <fetcher.Form method="post">
                <div className="flex flex-col gap-6">
                  <div className="grid gap-2">
                    <Label>Current Email</Label>
                    <div>{email}</div>
                  </div>
                  <div className="grid gap-2">
                    <div className="flex items-center">
                      <Label htmlFor="new-email">New Email</Label>
                    </div>
                    <Input
                      id="new-email"
                      type="email"
                      name="new-email"
                      required
                    />
                  </div>
                  {error && <p className="text-sm text-red-500">{error}</p>}
                  {success ? (
                    <div>
                      Confirmation email sent to both your old and new email
                      addresses. Please check your inboxes to confirm the
                      change.
                    </div>
                  ) : (
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Updating..." : "Update Email"}
                    </Button>
                  )}
                </div>
              </fetcher.Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
