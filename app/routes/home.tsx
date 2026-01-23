import Card from "~/components/index-page-card";
import { Link, useLoaderData } from "react-router";
import useEmblaCarousel from "embla-carousel-react";
import { Fragment, useEffect, useState } from "react";
import type { Route } from "./+types/home";
import { createClient } from "~/lib/server";

// NOTE: 즐겨찾기 게시글 제목 넘칠 때 글자 단위로 자르는 거 너무 어려워서 ellipsis로 했어요

export function meta() {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const { supabase } = createClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user?.id)
    .single();

  if (error) {
    console.error("Error fetching profile:", error);
  }

  const newAnnouncement = true;
  const points = "i";
  const posts: Post[] = [
    {
      board: "죄송게시판",
      title: "아직 구현이 안 됐습니다 ㅠㅠㅠ",
      likes: 2,
      comments: 1,
      new: true,
    },
  ];
  const clubs: Club[] = [
    {
      name: "기능 구현 안 됨",
      description: "코딩을 예술의 경지로 정보과학 동아리 데프콘",
      imageUrl: "https://picsum.photos/200/300?random=1",
    },
  ];
  const mpts: Club[] = [
    {
      name: "기능 구현 안 됨",
      description: "박강현과 함께하는 재미있는 프랑스어",
      imageUrl: "https://picsum.photos/200/300?random=7",
    },
  ];
  const studyGroups: Club[] = [
    {
      name: "기능 구현 안 됨",
      description: "박강현과 함께하는 재미있는 프랑스어",
      imageUrl: "https://picsum.photos/200/300?random=10",
    },
  ];
  return { profile, newAnnouncement, points, posts, clubs, mpts, studyGroups };
}

export default function Home() {
  const [emblaQuickRef, emblaQuickApi] = useEmblaCarousel({
    loop: false,
    slidesToScroll: 2,
  });
  const [emblaFindsRef] = useEmblaCarousel({
    loop: false,
    align: "start",
  });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnapList, setScrollSnapList] = useState<number[]>([]);
  const [selectedFindTab, setSelectedFindTab] = useState(0);

  const { profile, newAnnouncement, points, posts, clubs, mpts, studyGroups } =
    useLoaderData();
  const fivePosts = posts.slice(0, 5);
  const finds = [clubs, mpts, studyGroups];

  useEffect(() => {
    if (!emblaQuickApi) return;
    setScrollSnapList(emblaQuickApi.scrollSnapList());
    emblaQuickApi.on("select", () =>
      setSelectedIndex(emblaQuickApi.selectedScrollSnap()),
    );
  }, [emblaQuickApi]);

  return (
    <div className="h-[calc(100dvh-60px)] mb-15 overflow-y-auto overflow-x-hidden">
      <div className="flex flex-col bg-background py-8 px-5.5">
        <div className="flex pb-4">
          <div className="text-2xl font-semibold mr-1">{profile.name}</div>
          <div className="flex items-end grow text-sm font-normal text-[#999999]">
            {profile.student_number}
          </div>
          <Link to="/search" className="flex items-center">
            <img src="/icons/search.svg" alt="" />
          </Link>
          <Link to="/profile" className="flex items-center ml-5">
            <img src="/icons/profile-menu.svg" alt="" />
          </Link>
          <button className="ml-5">
            <img src="/icons/hamburger.svg" alt="" />
          </button>
        </div>
        <div className="flex justify-between px-5 pb-5">
          <a
            href="https://www.minjok.hs.kr/"
            className="flex flex-col items-center"
          >
            <img src="/icons/globe.svg" alt="" />
            <span className="text-[#767676] font-bold text-[10px]">
              홈페이지
            </span>
          </a>
          <a
            href="https://www.minjok.hs.kr/"
            className="flex flex-col items-center"
          >
            <img src="/icons/library.svg" alt="" />
            <span className="text-[#767676] font-bold text-[10px]">도서관</span>
          </a>
          <Link to="/gongang_other" className="flex flex-col items-center">
            <img src="/icons/clipboard.svg" alt="" />
            <span className="text-[#767676] font-bold text-[10px]">
              신청현황
            </span>
          </Link>
          <Link to="/morning-music" className="flex flex-col items-center">
            <img src="/icons/musical-notes-sharp.svg" alt="" />
            <span className="text-[#767676] font-bold text-[10px]">기상송</span>
          </Link>
        </div>
        <div className="pb-6">
          <div ref={emblaQuickRef}>
            <div className="grid grid-flow-col auto-cols-[100%] grid-rows-2 gap-x-8 gap-y-4">
              <Link to="/announcements">
                <Card className="flex py-5 px-6.75 items-center">
                  <div className="flex flex-col grow">
                    <div className="flex items-center text-base font-semibold mb-1">
                      전체공지
                      {newAnnouncement && (
                        <img
                          src="/icons/new.svg"
                          alt=""
                          className="inline-block ml-2"
                        />
                      )}
                    </div>
                    <div className="font-normal text-[#767676]">
                      기능 구현이 아직 안 됐습니다
                    </div>
                  </div>
                  <div>
                    <img src="/icons/notification.svg" alt="" />
                  </div>
                </Card>
              </Link>
              <Link to="/points">
                <Card className="flex py-5 px-6.75 items-center">
                  <div className="flex flex-col grow">
                    <div className="flex items-center text-base font-semibold mb-1">
                      상벌점 누계
                    </div>
                    <div className="font-normal text-[#767676]">
                      기능 구현이 아직 안 됐습니다
                    </div>
                  </div>
                  <div>
                    <Card className="bg-white shadow-[8px_8px_4px_0px_#4300D10D] px-6 py-2 text-[#4300D1] font-semibold text-xs">
                      {points} pt
                    </Card>
                  </div>
                </Card>
              </Link>
            </div>
          </div>
          <div className="flex justify-center gap-1.5 mt-5">
            {scrollSnapList.map((_, i) => (
              <div
                key={i}
                className={`w-1.5 h-1.5 rounded-full ${i === selectedIndex ? "bg-[#4300d1]" : "bg-[#dbdbdb]"}`}
              ></div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4 pb-8">
          <div className="flex">
            <div className="grow font-semibold text-[22px] leading-none">
              즐겨찾기
            </div>
            <Link
              to="/boards"
              className="flex items-end text-sm font-normal text-[#767676] leading-none"
            >
              더보기
            </Link>
            <div className="flex items-end">
              <img src="/icons/forward.svg" className="ml-1 mb-0.5" alt="" />
            </div>
          </div>
          <div>
            <Card className="grid p-4 w-full gap-4 grid-flow-row grid-cols-[60.5px_1fr_12px]">
              {fivePosts.map((post, i) => (
                <Fragment key={i}>
                  <div className="font-semibold text-sm overflow-hidden whitespace-nowrap leading-none">
                    {post.board}
                  </div>
                  <div className="flex font-normal gap-1.5 max-w-[calc(100vw-22px*2-16px*4-60.5px-12px)] text-sm text-[#767676] leading-none">
                    <div className="min-w-0 shrink whitespace-nowrap overflow-hidden text-ellipsis">
                      {post.title}
                    </div>
                    {post.likes && (
                      <span className="flex shrink-0 gap-0.5">
                        <span>
                          <img src="/icons/like.svg" alt="" />
                        </span>
                        <span className="flex items-end font-semibold text-[10px] text-[#3bbe95] mb-px">
                          {post.likes}
                        </span>
                      </span>
                    )}
                    {post.comments && (
                      <span className="flex shrink-0 gap-0.5">
                        <span>
                          <img src="/icons/comment.svg" alt="" />
                        </span>
                        <span className="flex items-end font-semibold text-[10px] text-[#111111] mb-px">
                          {post.comments}
                        </span>
                      </span>
                    )}
                  </div>
                  <div>{post.new && <img src="/icons/new.svg" alt="" />}</div>
                </Fragment>
              ))}
            </Card>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex">
            <div className="grow font-semibold text-[22px] leading-none">
              모집공고
            </div>
            <Link
              to="/finds"
              className="flex items-end text-sm font-normal text-[#767676] leading-none"
            >
              더보기
            </Link>
            <div className="flex items-end">
              <img src="/icons/forward.svg" className="ml-1 mb-0.5" alt="" />
            </div>
          </div>
          <div className="flex gap-2">
            {["동아리 공고", "MPT 신청", "스터디그룹"].map((tab, i) => (
              <button
                key={i}
                onClick={() => setSelectedFindTab(i)}
                className={`rounded-full py-2.25 px-4 transition-colors font-semibold text-sm leading-none
        ${
          selectedFindTab === i
            ? "bg-[#3bbe95] text-white"
            : "border border-[#111111] text-[#2f2f2f]"
        }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <div ref={emblaFindsRef}>
            <div className="flex gap-3">
              {finds[selectedFindTab].map((club: Club, i) => (
                <Card
                  className="flex flex-col flex-[0_0_140px] min-w-0 shrink-0 overflow-hidden"
                  key={i}
                >
                  <img
                    src={club.imageUrl}
                    alt={club.name}
                    className="w-full h-25 object-cover object-center"
                  />
                  <div className="flex flex-col px-2.5 py-3 gap-0.5">
                    <div className="font-medium text-[12px] text-[#111111]">
                      {club.name}
                    </div>
                    <div className="font-normal text-[12px] text-[#767676] leading-4">
                      {club.description}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

type Post = {
  board: string;
  title: string;
  likes?: number;
  comments?: number;
  new?: boolean;
};

type Club = {
  name: string;
  description: string;
  imageUrl: string;
};
