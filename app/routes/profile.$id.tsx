import React, { useState, useRef, useEffect } from "react";
import { redirect, useFetcher, useLoaderData, data, Link } from "react-router";
import { createClient } from "../lib/server";
import { getProfileById } from "../models/profiles.server";
import { cn } from "../lib/utils";
import type { Route } from "./+types/profile.$id";

type DisplayProfile = {
  name: string;
  wave: string;
  introduce: string;
  phone_number: string;
  email: string;
};

export async function loader({ params, request }: Route.LoaderArgs) {
  const { supabase, headers } = createClient(request);
  const memberId = params.id;

  console.log("Loading profile for user ID:", memberId);
  const { data: profileData, error } = await getProfileById(supabase, memberId);

  if (error) {
    const fallbackProfile: DisplayProfile = {
      name: "",
      wave: "",
      introduce: "",
      phone_number: "",
      email: "",
    };
    return data(
      { profile: fallbackProfile, isSelf: false, error: error.message },
      { headers },
    );
  }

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

  if (profileData.email !== user.email) {
    const { error: updateEmailError } = await supabase
      .from("profiles")
      .update({ email: user.email })
      .eq("id", user.id);
    if (updateEmailError) {
      console.error("Failed to update profile email:", updateEmailError);
    }
  }

  const profile: DisplayProfile = {
    name: profileData.name,
    wave: profileData.wave.toString(),
    introduce: profileData.bio,
    phone_number: profileData.phone_number,
    email: user.email!,
  };

  return data(
    { profile, isSelf: user.id === memberId, error: null },
    { headers },
  );
}

export async function action({ params, request }: Route.ActionArgs) {
  const { supabase, headers } = createClient(request);
  const {
    data: { user },
    error: getUserError,
  } = await supabase.auth.getUser();
  if (getUserError) {
    return data(
      { success: false, error: "Unauthorized", profile: null },
      { status: 401 },
    );
  }
  if (user?.id !== params.id) {
    return data(
      { success: false, error: "Unauthorized", profile: null },
      { status: 401 },
    );
  }

  const formData = await request.formData();
  const wave = formData.get("wave") as string;
  const name = formData.get("name") as string;
  const introduce = formData.get("introduce") as string;
  const phone_number = formData.get("phone_number") as string;

  console.log(wave, name, introduce, phone_number);

  const { error: updateError } = await supabase
    .from("profiles")
    .update({
      wave: Number.parseInt(wave),
      name,
      bio: introduce,
      phone_number,
    })
    .eq("id", user.id);

  if (updateError) {
    console.error("Update error:", updateError);
    return data(
      { success: false, error: "Failed to update profile", profile: null },
      { status: 500 },
    );
  }

  const { data: updatedProfile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const profile: DisplayProfile = {
    name: updatedProfile.name,
    wave: updatedProfile.wave.toString(),
    introduce: updatedProfile.bio,
    phone_number: updatedProfile.phone_number,
    email: updatedProfile.email,
  };

  return data({ success: true, error: null, profile }, { headers });
}

export default function ProfileWithHeart() {
  const { profile, isSelf, error } = useLoaderData<typeof loader>();
  const [activeButton, setActiveButton] = useState("info");
  const [isEditing, setIsEditing] = useState(false);
  const [displayProfile, setDisplayProfile] = useState<DisplayProfile>(profile);
  const profileRef = useRef<DisplayProfile>(profile);

  const fetcher = useFetcher<typeof action>();
  const success = fetcher.data?.success;
  const updateError = fetcher.data?.error;
  const isUpdating = fetcher.state !== "idle";

  useEffect(() => {
    if (!fetcher.data) return;
    if (fetcher.data.success) {
      profileRef.current = fetcher.data.profile!;
      setDisplayProfile(fetcher.data.profile!);
    }
    if (fetcher.data.error) {
      setDisplayProfile(profileRef.current);
    }
  }, [fetcher.data]);

  const handleButtonClick = (key: string) => {
    setActiveButton(key);
  };

  const handleEditClick = () => {
    setIsEditing(true);
    setActiveButton("info");
  };
  const handleCancelClick = () => {
    setIsEditing(false);
    setDisplayProfile(profileRef.current);
  };

  return (
    <fetcher.Form
      method="post"
      onSubmit={() => setIsEditing(false)}
      className="flex flex-col h-[calc(100dvh-60px)] w-full mb-15 overflow-y-auto overflow-x-hidden relative"
    >
      <div className="sticky top-0">
        <div
          className="w-full h-[40svh] min-h-55 max-h-105 bg-cover bg-center"
          style={{
            backgroundImage: "url(https://picsum.photos/800/1200?random=2)",
          }}
        ></div>
      </div>
      <div className="flex-1 w-full min-h-240 rounded-t-3xl -mt-6 bg-white shadow-md z-10 relative">
        <div className="absolute w-42 aspect-square top-0 left-1/2 -translate-x-1/2 -translate-y-3/5">
          <img
            src="https://i.postimg.cc/VsJ3N4Cn/ad61a9f2f7759b4360b81233726767c2224215c6.png"
            alt="프로필"
            className="w-full h-full rounded-full border-4 border-white overflow-hidden object-cover"
          />
          <div className="absolute bottom-2.5 right-2.5 z-20 flex w-9 aspect-square items-center justify-center rounded-full border-2 border-white bg-gray-200 text-lg">
            ❤️
          </div>
        </div>
        <div className="flex flex-col items-center gap-3 px-6 pt-20 pb-6">
          <div className="flex flex-row items-center relative">
            <div className="flex flex-row text-xl font-semibold">
              <input
                name="wave"
                value={displayProfile.wave}
                readOnly={!isEditing}
                onChange={(e) =>
                  setDisplayProfile((prev) => ({
                    ...prev,
                    wave: e.target.value,
                  }))
                }
                className={`field-sizing-content outline-none ${isEditing ? "underline decoration-gray-500" : ""}`}
              />
              <span className="mr-1">기</span>
              <input
                name="name"
                value={displayProfile.name}
                readOnly={!isEditing}
                onChange={(e) =>
                  setDisplayProfile((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
                className={`field-sizing-content outline-none ${isEditing ? "underline decoration-gray-500" : ""}`}
              />
            </div>
            {isSelf &&
              (isEditing ? (
                <div className="absolute -right-12 flex flex-row gap-3 items-center">
                  <button
                    type="submit"
                    className="font-semibold text-green-600"
                  >
                    &#x2713;
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelClick}
                    className="font-semibold text-red-600"
                  >
                    &#x2717;
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleEditClick}
                  aria-label="프로필 편집"
                  className="absolute -right-3 translate-x-full transition-all duration-200"
                >
                  <svg
                    width="20px"
                    height="20px"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="m18.5 2.5 a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4Z" />
                  </svg>
                </button>
              ))}
          </div>
          <div className="flex flex-row gap-2 sticky top-0 bg-white w-full justify-center">
            <Button
              onClick={() => handleButtonClick("info")}
              selected={activeButton === "info"}
            >
              정보
            </Button>
            <Button
              onClick={() => handleButtonClick("chat")}
              selected={activeButton === "chat"}
            >
              대화하기
            </Button>
            <Button
              onClick={() => handleButtonClick("posts")}
              selected={activeButton === "posts"}
            >
              글 목록
            </Button>
          </div>
          {error ? (
            <div className="w-full rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 wrap-break-word">
              프로필 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
            </div>
          ) : isUpdating ? (
            <div className="w-full rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-600 wrap-break-word">
              프로필 정보를 업데이트하는 중이에요...
            </div>
          ) : success ? (
            <div className="w-full rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-600 wrap-break-word">
              프로필 정보가 성공적으로 업데이트되었어요!
            </div>
          ) : updateError ? (
            <div className="w-full rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 wrap-break-word">
              프로필 정보를 업데이트하지 못했어요. 잠시 후 다시 시도해 주세요.
            </div>
          ) : null}
          <div className="flex flex-col gap-6 w-full">
            {activeButton === "info" ? (
              <>
                <div>
                  <h3 className="text-lg leading-7 font-semibold text-gray-800">
                    소개
                  </h3>
                  <textarea
                    key={isEditing ? "edit" : "view"}
                    name="introduce"
                    value={displayProfile.introduce}
                    readOnly={!isEditing}
                    onChange={(e) =>
                      setDisplayProfile((prev) => ({
                        ...prev,
                        introduce: e.target.value,
                      }))
                    }
                    className={`field-sizing-content w-full text-base leading-6 font-normal text-gray-500 wrap-break-word ${isEditing ? "outline outline-black rounded-xs" : ""}`}
                  />
                </div>
                <div>
                  <h3 className="text-lg leading-7 font-semibold text-gray-800">
                    전화번호
                  </h3>
                  <textarea
                    key={isEditing ? "edit" : "view"}
                    name="phone_number"
                    value={displayProfile.phone_number}
                    readOnly={!isEditing}
                    onChange={(e) =>
                      setDisplayProfile((prev) => ({
                        ...prev,
                        phone_number: e.target.value,
                      }))
                    }
                    className={`field-sizing-content w-full text-base leading-6 font-normal text-gray-500 wrap-break-word ${isEditing ? "outline outline-black rounded-xs" : ""}`}
                  />
                </div>
                <div>
                  <h3 className="flex items-center text-lg leading-7 font-semibold text-gray-800">
                    이메일
                    {isEditing && (
                      <Link
                        to="/change-email"
                        className="border border-black px-1 text-sm ml-1 rounded-md"
                      >
                        변경
                      </Link>
                    )}
                  </h3>
                  <p
                    className={`w-full text-base leading-6 font-normal text-gray-500 wrap-break-word`}
                  >
                    {displayProfile.email}
                  </p>
                </div>
              </>
            ) : activeButton === "chat" ? (
              <div>기능 구현 안 됨</div>
            ) : (
              <div>기능 구현 안 됨</div>
            )}
          </div>
        </div>
      </div>
    </fetcher.Form>
  );
}

function Button({
  selected,
  className,
  children,
  ...props
}: Readonly<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }
>) {
  return (
    <button
      className={cn(
        "flex flex-row items-center justify-center font-semibold leading-none rounded-full transition-all duration-200 border",
        "px-4 py-2 text-xs",
        selected
          ? "border-transparent bg-emerald-500 text-white"
          : "border-neutral-900 bg-white text-slate-700",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
