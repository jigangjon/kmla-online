import { NavLink, Outlet, useLoaderData, useNavigation } from "react-router";
import { redirect } from "react-router";
import { createClient } from "../lib/server";

export async function loader({ request }) {
  const { supabase, headers } = createClient(request);
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    console.error("User error:", error);
  }

  if (!user) {
    const url = new URL(request.url);
    const redirectTo = encodeURIComponent(url.pathname + url.search);
    throw redirect(`/login?redirectTo=${redirectTo}`);
  }

  return Response.json(
    { userId: user.id, newPost: false, newChatCount: 0 },
    { headers },
  );
}

export default function AppShell() {
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";
  const { newPost, newChatCount } = useLoaderData();

  return (
    <div className="min-h-[100svh] bg-white text-[#111827]">
      {isLoading && (
        <div className="h-1 w-full bg-[#10c1a5]/40">
          <div className="h-1 w-1/3 animate-pulse bg-[#10c1a5]" />
        </div>
      )}
      <Outlet />
      <nav className="flex fixed bg-white w-full bottom-0 justify-around py-4">
        <HomeIcon />
        <CapIcon />
        <ListIcon newPost={newPost} />
        <ChatIcon newChatCount={newChatCount} />
        <UserIcon />
      </nav>
    </div>
  );
}

function HomeIcon() {
  return (
    <NavLink to="/" className="w-7 h-7" end>
      {({ isActive }) => (
        <img
          src={isActive ? "/icons/home-active.svg" : "/icons/home.svg"}
          className="h-full aspect-square"
          alt=""
        />
      )}
    </NavLink>
  );
}

function CapIcon() {
  return (
    <NavLink to="/academics" className="w-7 h-7">
      {({ isActive }) => (
        <img
          src={isActive ? "/icons/school-active.svg" : "/icons/school.svg"}
          className="h-full aspect-square"
          alt=""
        />
      )}
    </NavLink>
  );
}

/**
 * @param {{newPost: boolean}} props
 */
function ListIcon({ newPost }) {
  return (
    <NavLink to="/boards" className="w-7 h-7 relative">
      {({ isActive }) => (
        <>
          <img
            src={isActive ? "/icons/article-active.svg" : "/icons/article.svg"}
            className="h-full aspect-square"
            alt=""
          />
          {newPost && (
            <div className="absolute top-0 right-0 bg-[#3bbe95] text-white rounded-full w-1 h-1"></div>
          )}
        </>
      )}
    </NavLink>
  );
}

/**
 * @param {{newChatCount: number}} props
 */
function ChatIcon({ newChatCount }) {
  return (
    <NavLink to="/chat" className="w-7 h-7 relative">
      {({ isActive }) => (
        <>
          <img
            src={
              isActive
                ? "/icons/chatbubbles-active.svg"
                : "/icons/chatbubbles.svg"
            }
            className="h-full aspect-square"
            alt=""
          />
          {newChatCount ? (
            <div className="absolute flex items-center justify-center top-[-3.5px] right-[-5.5px] bg-[#3bbe95] text-white rounded-full w-3.5 h-3.5 text-[11px]">
              {newChatCount}
            </div>
          ) : null}
        </>
      )}
    </NavLink>
  );
}
function UserIcon() {
  return (
    <NavLink to="/profile" className="w-7 h-7">
      {({ isActive }) => (
        <img
          src={isActive ? "/icons/profile-active.svg" : "/icons/profile.svg"}
          className="h-full aspect-square"
          alt=""
        />
      )}
    </NavLink>
  );
}
