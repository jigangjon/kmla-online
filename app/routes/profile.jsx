import { redirect } from "react-router";
import { createClient } from "../lib/server";

export async function loader({ request }) {
  const { supabase, headers } = createClient(request);
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    console.error("User error:", userError);
  }

  if (!user) {
    const url = new URL(request.url);
    const redirectTo = encodeURIComponent(url.pathname + url.search);
    throw redirect(`/login?redirectTo=${redirectTo}`);
  }

  return redirect(`/profile/${user.id}`, { headers });
}
