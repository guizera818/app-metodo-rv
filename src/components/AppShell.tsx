import { ReactNode } from 'react';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-[100dvh] bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <main className="mx-auto w-full max-w-2xl px-[20px] pt-[16px] pb-[96px]">
        {children}
      </main>
    </div>
  );
}
