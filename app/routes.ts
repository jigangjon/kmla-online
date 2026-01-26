import {
  index,
  layout,
  route,
  type RouteConfig,
} from "@react-router/dev/routes";

export default [
  layout("layouts/_app.jsx", [
    index("routes/home.tsx"),
    route("morning-music", "routes/morning-music.jsx"),
    route("gongang_other", "routes/gongang_other.jsx"),
    route("profile", "routes/profile.jsx"),
    route("profile/:id", "routes/profile.$id.tsx"),
    route("submitsong", "routes/submit-song.tsx"),
    route("boards/request", "routes/boards-request.jsx"),
    route("boards/:slug/members", "routes/board.$slug.members.jsx"),
    route("posts/new", "routes/posts.new.jsx"),
    route("my-boards", "routes/my-boards.jsx"),
    route("join-requests", "routes/join-requests.jsx"),
    route("/boards", "routes/boards.jsx"),
  ]),
  route("/login", "routes/login.tsx"),
  route("/sign-up", "routes/sign-up.tsx"),
  route("/forgot-password", "routes/forgot-password.tsx"),
  route("/update-password", "routes/update-password.tsx"),
  route("/logout", "routes/logout.tsx"),
  route("/protected", "routes/protected.tsx"),
  route("/auth/confirm", "routes/auth.confirm.tsx"),
  route("/auth/error", "routes/auth.error.tsx"),
  route("/change-email", "routes/change-email.tsx"),
  route("/change-password", "routes/change-password.tsx"),
  route("/search", "routes/searchEasy.jsx"),
  route("/boards/:slug/join", "routes/board.$slug.join.jsx"),
  // Dynamic board pages (must come after static /boards routes)
  route("/boards/:slug", "routes/board.jsx"),
  route("/posts/:id", "routes/posts.$id.jsx"),
] satisfies RouteConfig;
