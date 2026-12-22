import { AppShell } from "@/components/shell/AppShell";
import { SignedIn } from "@/components/shell/SignedIn";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SignedIn>
      <AppShell>{children}</AppShell>
    </SignedIn>
  );
}
