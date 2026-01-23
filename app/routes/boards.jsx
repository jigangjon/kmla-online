import { Link, useLoaderData } from "react-router";
import { createClient } from "../lib/server";
import { listBoards } from "../models/boards.server";
import { listMembershipsForUser } from "../models/memberships.server";

const containerClass = "mx-auto w-full max-w-[430px] px-4 sm:px-6";

export const links = () => [];

export function meta() {
  return [
    { title: "게시판" },
    { name: "description", content: "게시판 카테고리" },
  ];
}

export async function loader({ request }) {
  const { supabase, headers } = createClient(request);
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const { data, error } = await listBoards(supabase);

  if (error) {
    console.error("Failed to load boards", error);
    return Response.json({ boards: [], memberships: [] }, { headers });
  }

  let memberships = [];
  if (session?.user) {
    const { data: membershipRows, error: membershipError } =
      await listMembershipsForUser(supabase, session.user.id);
    if (membershipError) {
      console.error("Failed to load memberships", membershipError);
    } else {
      memberships = membershipRows ?? [];
    }
  }

  return Response.json({ boards: data ?? [], memberships }, { headers });
}

export default function BoardsPage() {
  const { boards } = useLoaderData();
  const noticesLeft = boards
    .filter((board) => board.section === "notice" && board.side === "left")
    .map((board) => ({ name: board.name, slug: board.slug }));
  const noticesRight = boards
    .filter((board) => board.section === "notice" && board.side === "right")
    .map((board) => ({ name: board.name, slug: board.slug }));
  const favorites = boards
    .filter((board) => board.section === "favorite")
    .map((board) => ({ name: board.name, slug: board.slug }));

  const getBoardHref = (board) =>
    `/boards/${encodeURIComponent(board.slug || board.name)}`;

  return (
    <div className="min-h-[100svh] bg-white text-[#111827]">
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/95 backdrop-blur-md">
        <div className={`${containerClass} flex items-center gap-3 py-3`}>
          <Link to="/" aria-label="뒤로" className="-ml-1 p-1 text-inherit">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M15 6L9 12L15 18"
                stroke="#111827"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
          <h1 className="text-2xl font-bold">게시판(구현 안 됨)</h1>
        </div>
        <div className={`${containerClass} flex items-center gap-2 pb-3 pt-1`}>
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-full border border-transparent bg-[#10c1a5] px-3 py-1.5 text-[13px] font-semibold text-white"
            >
              메뉴
            </button>
            <button
              type="button"
              className="rounded-full border border-gray-300 bg-white px-3 py-1.5 text-[13px] font-semibold text-[#111827]"
            >
              최신순
            </button>
          </div>
          <Link
            to="/boards/request"
            className="ml-auto text-sm text-[#6b7280] transition hover:text-[#111827]"
          >
            게시판 개설요청 &gt;
          </Link>
        </div>
      </header>

      <main className={`${containerClass} pb-24 pt-4`}>
        <section className="mb-4">
          <h2 className="mb-3 text-[22px] font-bold leading-tight">
            학생 공지
          </h2>
          <div className="grid grid-cols-2 items-start gap-x-6">
            <ul className="grid list-none gap-y-3 p-0">
              {noticesLeft.map((board) => (
                <li
                  key={board.slug || board.name}
                  className="flex h-8 items-center"
                >
                  <Link
                    className="block truncate text-[15px] text-[#111827] hover:underline"
                    to={getBoardHref(board)}
                  >
                    {board.name}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="grid list-none gap-y-3 p-0">
              {noticesRight.map((board) => (
                <li
                  key={board.slug || board.name}
                  className="flex h-8 items-center"
                >
                  <Link
                    className="block truncate text-[15px] text-[#111827] hover:underline"
                    to={getBoardHref(board)}
                  >
                    {board.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <hr className="my-6 h-px border-0 bg-gray-200" />

        <section className="mb-4">
          <div className="flex items-center">
            <h2 className="text-[22px] font-bold leading-tight">
              즐겨찾는 게시판
            </h2>
            <Link
              to="#"
              className="ml-auto text-sm text-gray-500 transition hover:text-[#111827]"
            >
              더보기 ▸
            </Link>
          </div>
          <ul className="mt-3 grid list-none gap-y-3 p-0 text-[15px]">
            {favorites.map((board) => (
              <li key={board.slug || board.name}>
                <Link
                  className="block text-[#111827] hover:underline"
                  to={getBoardHref(board)}
                >
                  {board.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
