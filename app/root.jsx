import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import "./app.css";
import { createClient } from "./lib/server";
import { ensureDefaultBoardMemberships } from "./models/memberships.server";

export const links = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
  {
    rel: "stylesheet",
    as: "style",
    crossOrigin: "anonymous",
    href: "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css",
  },
];

export async function loader({ request }) {
  const { supabase, headers } = createClient(request);
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    console.error("User error:", userError);
  }

  let profile = null;

  if (user) {
    await ensureDefaultBoardMemberships(request, user.id);

    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("id, email, name, wave, has_avatar")
      .eq("id", user.id)
      .single();

    if (profileError) {
      console.error("Profile load error:", profileError);
    } else {
      if (profileData.email !== user.email) {
        const { error: updateEmailError } = await supabase
          .from("profiles")
          .update({ email: user.email })
          .eq("id", user.id);

        if (updateEmailError) {
          console.error("Failed to update profile email:", updateEmailError);
        }
        profileData.email = user.email;
      }
      profile = profileData;
    }
  }

  return Response.json(
    { user: { id: user?.id, email: user?.email }, profile },
    { headers },
  );
}

export function Layout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
