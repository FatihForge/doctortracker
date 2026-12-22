'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentAdmin } from '@/services/authService';

export default function NotFound() {
  const router = useRouter();

  useEffect(() => {
    let active = true;

    async function redirectByAuth() {
      try {
        await getCurrentAdmin();
        if (active) router.replace('/dashboard');
      } catch {
        if (active) router.replace('/login');
      }
    }

    redirectByAuth();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f8f6]">
      <div className="flex items-center gap-3 rounded-2xl border border-[#e6e8e4] bg-white px-5 py-3.5 shadow-xs">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#0e4d45] border-t-transparent" />
        <span className="text-sm font-medium text-[#5c6864]">
          Redirecting...
        </span>
      </div>
    </div>
  );
}
