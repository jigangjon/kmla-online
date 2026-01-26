import { redirect } from "react-router";
import { createClient } from "~/lib/server";
import { createSongSubmission } from "~/models/songs.server";
import { localYYYYMMDD } from "~/utils/dates";

function getVideoId(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) return parsed.pathname.slice(1);
    return parsed.searchParams.get("v");
  } catch {
    return null;
  }
}

export async function action({ request }) {
  const { supabase, headers } = createClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const url = new URL(request.url);
    const redirectTo = encodeURIComponent(url.pathname + url.search);
    throw redirect(`/login?redirectTo=${redirectTo}`);
  }

  const form = await request.formData();
  const url = String(form.get("url") || "");
  const title = String(form.get("title") || "");
  const thumbnail = String(form.get("thumbnail") || "");

  if (!url) {
    return Response.json(
      { ok: false, message: "URL is required." },
      { status: 400, headers },
    );
  }

  const videoId = getVideoId(url);

  const { error } = await createSongSubmission(supabase, {
    user_id: user.id,
    youtube_url: url,
    youtube_video_id: videoId,
    youtube_title: title || null,
    youtube_thumbnail_url: thumbnail || null,
    scheduled_date: localYYYYMMDD(new Date()),
    status: "pending",
  });

  if (error) {
    console.error("Insert failed:", error);
    return Response.json(
      { ok: false, message: error.message },
      { status: 400, headers },
    );
  }

  return Response.json({ ok: true }, { headers });
}
