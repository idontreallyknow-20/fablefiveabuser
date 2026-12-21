import { publicMetadata } from "@/lib/site";

export const metadata = publicMetadata({
  path: "/login",
  title: "Sign in to Orbit, a quiet personal dashboard",
  description:
    "Sign in to Orbit, a personal dashboard for your priorities, projects, training, calendar and music. No account? Look around the preview first.",
});

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
