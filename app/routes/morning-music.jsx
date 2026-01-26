import { redirect, useFetcher, useLoaderData } from "react-router";
import { createClient } from "../lib/server";
import {
  listApprovedSongsForDate,
  listSongsForUser,
} from "../models/songs.server";
import { listProfilesByIds } from "../models/profiles.server";
import { localYYYYMMDD } from "../utils/dates";
import { useState, useEffect } from "react";
import { SearchSongModal } from "../components/SearchSongModal";

function getThumbnail(song) {
  if (song?.youtube_thumbnail_url) return song.youtube_thumbnail_url;
  if (song?.youtube_video_id) {
    return `https://img.youtube.com/vi/${song.youtube_video_id}/hqdefault.jpg`;
  }
}

export async function loader({ request }) {
  const { supabase, headers } = createClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const url = new URL(request.url);
    const redirectTo = encodeURIComponent(url.pathname + url.search);
    throw redirect(`/login?redirectTo=${redirectTo}`);
  }

  const todayKey = localYYYYMMDD(new Date());
  const { data: todaySongs, error: todayError } =
    await listApprovedSongsForDate(supabase, todayKey);

  if (todayError) {
    console.error("Failed to load today songs", todayError);
  }

  let pastSongs = [];
  if (user) {
    const { data, error } = await listSongsForUser(supabase, user.id, 20);
    if (error) {
      console.error("Failed to load user songs", error);
    } else {
      pastSongs = data ?? [];
    }
  }

  const profileIds = Array.from(
    new Set(
      [...(todaySongs ?? []), ...(pastSongs ?? [])]
        .map((song) => song.user_id)
        .filter(Boolean),
    ),
  );
  const { data: profiles } = await listProfilesByIds(supabase, profileIds);
  const profileMap = new Map(
    (profiles ?? []).map((profile) => [profile.id, profile]),
  );

  const hydrate = (song) => ({
    ...song,
    author: profileMap.get(song.user_id) ?? null,
  });

  return Response.json(
    {
      todaySongs: (todaySongs ?? []).map(hydrate),
      pastSongs: (pastSongs ?? []).map(hydrate),
      isAuthed: Boolean(user),
    },
    { headers },
  );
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

  const formData = await request.formData();
  const intent = String(formData.get("intent") || "");

  if (intent === "delete") {
    const id = Number(formData.get("id") || 0);
    if (!id) {
      return Response.json({ ok: false }, { status: 400, headers });
    }

    const { error } = await supabase.from("songs").delete().eq("id", id);

    if (error) {
      console.error("Failed to delete song", error);
      return Response.json({ ok: false }, { status: 400, headers });
    }
  }

  return Response.json({ ok: true }, { headers });
}

export default function MorningMusic() {
  const { todaySongs, pastSongs, isAuthed } = useLoaderData();
  const fetcher = useFetcher();

  console.log(pastSongs);

  const [searchOpen, setSearchOpen] = useState(false);
  const submitSongFetcher = useFetcher();

  async function handlePick(video) {
    const payload = new FormData();
    payload.set("url", video.url);
    payload.set("title", video.title);
    payload.set("thumbnail", video.thumbnail);

    submitSongFetcher.submit(payload, {
      method: "post",
      action: "/submitsong",
    });
  }

  useEffect(() => {
    if (submitSongFetcher.data?.ok) {
      alert("Song submitted.");
    }
  }, [submitSongFetcher.data]);

  return (
    <div className="flex flex-col h-[calc(100dvh-60px)] w-full mb-15 overflow-y-auto overflow-x-hidden">
      <div className="flex-1 bg-[#F8F8FA] px-[5vw] py-[5vw]">
        <div className="mt-[2vh] mb-[3vh] gap-[2vw] flex flex-row items-center">
          <svg
            width="30px"
            height="30px"
            viewBox="0 0 35 35"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M13.125 14.9023V14.4922C13.125 13.4777 13.8086 12.6465 14.782 12.4011L26.7169 9.21006C26.9192 9.15593 27.1312 9.14899 27.3365 9.18976C27.5419 9.23053 27.7352 9.31792 27.9014 9.44521C28.0677 9.57249 28.2025 9.73626 28.2954 9.92388C28.3884 10.1115 28.437 10.318 28.4375 10.5273V12.0313"
              stroke="black"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M28.4375 20.2303V25.699C28.4375 26.6499 27.8271 27.4483 26.9336 27.7498L25.4297 28.2967C23.6592 28.8928 21.875 27.5844 21.875 25.699C21.8709 25.2147 22.0211 24.7417 22.3037 24.3484C22.5864 23.9551 22.9869 23.662 23.4473 23.5115L26.9336 22.2708C27.8271 21.97 28.4375 21.1811 28.4375 20.2303ZM28.4375 20.2303V3.96484C28.437 3.86018 28.4125 3.75703 28.3659 3.66334C28.3192 3.56964 28.2517 3.48791 28.1685 3.42444C28.0853 3.36097 27.9886 3.31746 27.8859 3.29725C27.7832 3.27705 27.6772 3.28069 27.5762 3.30791L13.9453 6.97265C13.7076 7.0398 13.4985 7.18323 13.3503 7.38086C13.202 7.57849 13.1229 7.81937 13.125 8.0664V23.5156M13.125 23.5156C13.125 24.4665 12.5146 25.2656 11.6211 25.5664L8.06641 26.7969C7.11758 27.1168 6.5625 27.974 6.5625 28.9844C6.5625 30.8697 8.37539 32.1665 10.1172 31.582L11.6211 31.0352C12.5146 30.7344 13.125 29.9359 13.125 28.9844V23.5156Z"
              stroke="black"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <h1 className="m-0 text-[24px] leading-[34px] tracking-[-0.025em] font-semibold lg:text-[40px]">
            기상송
          </h1>
        </div>

        <section className="mb-[5vh]">
          <h2 className="mt-0 mb-[2vh] text-[16px] leading-6 tracking-[-0.025em] font-semibold">
            오늘의 기상송
          </h2>

          <div className="flex flex-col gap-[1vh]">
            {todaySongs.map((song, idx) => (
              <div
                key={song?.id ?? `slot-${idx}`}
                className="min-h-[80px] overflow-hidden rounded-[12px] bg-white flex items-center p-0 lg:min-h-[120px]"
              >
                <img
                  src={song ? getThumbnail(song) : "/default-thumbnail.png"}
                  alt={song?.youtube_title || "Unknown"}
                  className="h-[80px] w-[120px] flex-shrink-0 object-cover rounded-l-[12px] lg:h-[120px] lg:w-[200px]"
                />
                <div className="flex-1 px-4 py-3">
                  <b className="block mb-1 text-[14px] font-semibold lg:text-[18px]">
                    {song?.youtube_title || "Unknown"}
                  </b>
                  <p className="m-0 p-0 text-[12px] font-normal text-[#545454] lg:text-[16px]">
                    {song?.author
                      ? `${song.author.wave}기 ${song.author.name}`
                      : "Anonymous"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-[10vh] flex flex-col">
          <h2 className="mb-[2vh] text-[16px] leading-6 tracking-[-0.025em] font-semibold">
            신청목록
          </h2>

          {!isAuthed ? (
            <p className="opacity-70">Login to view your past submissions.</p>
          ) : (
            <div className="flex flex-col gap-[1.5vh]">
              {pastSongs.length === 0 ? (
                <p className="opacity-70">No past submissions yet.</p>
              ) : (
                pastSongs.map((song) => (
                  <div
                    key={song.id}
                    className="min-h-[60px] rounded-[12px] bg-white px-5 py-4 flex items-center justify-between"
                  >
                    <div>
                      <div className="text-base font-medium">
                        {song.youtube_title || "Unknown"}
                      </div>
                      <div className="text-sm font-normal text-gray-500">
                        {song.author
                          ? `${song.author.wave}기 ${song.author.name}`
                          : "Anonymous"}
                      </div>
                    </div>
                    <fetcher.Form method="post">
                      <input type="hidden" name="intent" value="delete" />
                      <input type="hidden" name="id" value={song.id} />
                      <button
                        type="submit"
                        className="flex h-8 w-8 items-center justify-center cursor-pointer border-none bg-transparent p-0 hover:opacity-70"
                        disabled={fetcher.state === "submitting"}
                        title="Delete"
                      >
                        <img
                          src="/delete.png"
                          alt="delete"
                          className="h-6 w-6"
                          style={{
                            opacity: fetcher.state === "submitting" ? 0.5 : 1,
                          }}
                        />
                      </button>
                    </fetcher.Form>
                  </div>
                ))
              )}
            </div>
          )}
        </section>

        <button
          className="flex items-center justify-center fixed bottom-20 right-5 w-15 aspect-square rounded-full bg-emerald-500 cursor-pointer border-none p-0 hover:opacity-80"
          onClick={() => setSearchOpen(true)}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M8 18V10H0V8H8V0H10V8H18V10H10V18H8Z" fill="#FFFFFF" />
          </svg>
        </button>
      </div>
      <SearchSongModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onPick={async (video) => {
          await handlePick(video);
          setSearchOpen(false);
        }}
      />
    </div>
  );
}
