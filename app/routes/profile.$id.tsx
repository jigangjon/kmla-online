import React, { useState, useRef, useEffect } from "react";
import { redirect, useFetcher, useLoaderData, data, Link } from "react-router";
import { type FileUpload, parseFormData } from "@remix-run/form-data-parser";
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
  profile_background_url?: string;
  avatar_url?: string;
  profile_background_version?: number;
  avatar_version?: number;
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

  let profile_background_url: string | undefined;
  if (profileData.has_profile_background) {
    const {
      data: { publicUrl },
    } = supabase.storage
      .from("profile_background_images")
      .getPublicUrl(`${memberId}/background.webp`);
    profile_background_url = publicUrl;
  }

  let avatar_url: string | undefined;
  if (profileData.has_avatar) {
    const {
      data: { publicUrl },
    } = supabase.storage
      .from("avatar_images")
      .getPublicUrl(`${memberId}/avatar.webp`);
    avatar_url = publicUrl;
  }

  const now = Date.now();

  const profile: DisplayProfile = {
    name: profileData.name,
    wave: profileData.wave.toString(),
    introduce: profileData.bio,
    phone_number: profileData.phone_number,
    email: user.email!,
    profile_background_url,
    avatar_url,
    profile_background_version: now,
    avatar_version: now,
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

  const uploadHandler = async (fileUpload: FileUpload) => {
    if (fileUpload.fieldName === "profile_background") {
      console.log("Uploading profile background image:", fileUpload);
      const { error } = await supabase.storage
        .from("profile_background_images")
        .upload(`${user.id}/background.webp`, fileUpload, {
          upsert: true,
        });
      if (error) return error.message;
      return null;
    }
  };

  const formData = await parseFormData(request, uploadHandler);
  const wave = formData.get("wave") as string;
  const name = formData.get("name") as string;
  const introduce = formData.get("introduce") as string;
  const phone_number = formData.get("phone_number") as string;
  const profileBackgroundError = formData.get("profile_background");
  console.log("Profile background upload error:", profileBackgroundError);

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

  const {
    data: { publicUrl: profile_background_url },
  } = supabase.storage
    .from("profile_background_images")
    .getPublicUrl(`${user.id}/background.webp`);

  const now = Date.now();

  const profile: DisplayProfile = {
    name: updatedProfile.name,
    wave: updatedProfile.wave.toString(),
    introduce: updatedProfile.bio,
    phone_number: updatedProfile.phone_number,
    email: updatedProfile.email,
    profile_background_url,
    profile_background_version: now,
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

  console.log("background url:", displayProfile.profile_background_url);

  const backgroundInputRef = useRef<HTMLInputElement>(null);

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

  const handleBackgroundEditClick = () => {
    backgroundInputRef.current?.click();
  };

  return (
    <fetcher.Form
      method="post"
      encType="multipart/form-data"
      onSubmit={() => setIsEditing(false)}
      className="flex flex-col h-[calc(100dvh-60px)] w-full mb-15 overflow-y-auto overflow-x-hidden relative"
    >
      <div className="sticky top-0">
        <div
          className="w-full h-[40svh] min-h-55 max-h-105 bg-cover bg-center"
          style={{
            backgroundImage: `url(${displayProfile.profile_background_url}?v=${displayProfile.profile_background_version})`,
            backgroundColor: "#cccccc",
          }}
        ></div>
        <div className="absolute bottom-8.5 right-4 flex flex-row gap-2">
          <button type="button" onClick={handleBackgroundEditClick}>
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
          <button type="button">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              x="0px"
              y="0px"
              width="20px"
              height="20px"
              viewBox="0 0 48 48"
            >
              <path d="M 24 4 C 20.491685 4 17.570396 6.6214322 17.080078 10 L 10.238281 10 A 1.50015 1.50015 0 0 0 9.9804688 9.9785156 A 1.50015 1.50015 0 0 0 9.7578125 10 L 6.5 10 A 1.50015 1.50015 0 1 0 6.5 13 L 8.6386719 13 L 11.15625 39.029297 C 11.427329 41.835926 13.811782 44 16.630859 44 L 31.367188 44 C 34.186411 44 36.570826 41.836168 36.841797 39.029297 L 39.361328 13 L 41.5 13 A 1.50015 1.50015 0 1 0 41.5 10 L 38.244141 10 A 1.50015 1.50015 0 0 0 37.763672 10 L 30.919922 10 C 30.429604 6.6214322 27.508315 4 24 4 z M 24 7 C 25.879156 7 27.420767 8.2681608 27.861328 10 L 20.138672 10 C 20.579233 8.2681608 22.120844 7 24 7 z M 11.650391 13 L 36.347656 13 L 33.855469 38.740234 C 33.730439 40.035363 32.667963 41 31.367188 41 L 16.630859 41 C 15.331937 41 14.267499 40.033606 14.142578 38.740234 L 11.650391 13 z M 20.476562 17.978516 A 1.50015 1.50015 0 0 0 19 19.5 L 19 34.5 A 1.50015 1.50015 0 1 0 22 34.5 L 22 19.5 A 1.50015 1.50015 0 0 0 20.476562 17.978516 z M 27.476562 17.978516 A 1.50015 1.50015 0 0 0 26 19.5 L 26 34.5 A 1.50015 1.50015 0 1 0 29 34.5 L 29 19.5 A 1.50015 1.50015 0 0 0 27.476562 17.978516 z"></path>
            </svg>
          </button>
          <input
            type="file"
            name="profile_background"
            ref={backgroundInputRef}
            className="hidden"
          />
        </div>
      </div>
      <div className="flex-1 w-full min-h-240 rounded-t-3xl -mt-6 bg-white shadow-md z-10 relative">
        <div className="absolute w-42 aspect-square top-0 left-1/2 -translate-x-1/2 -translate-y-3/5">
          <img
            src={`${displayProfile.avatar_url || "/icons/default-avatar.svg"}?v=${displayProfile.avatar_version}`}
            alt="프로필"
            className="w-full h-full rounded-full bg-white border-4 border-white overflow-hidden object-cover"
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
  type = "button",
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
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}
