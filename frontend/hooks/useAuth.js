'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentAdmin } from '@/services/authService';

export function useAuth({ redirectIfUnauthenticated = true } = {}) {
  const router = useRouter();
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const data = await getCurrentAdmin();
        if (active) {
          setAdmin(data.admin || null);
        }
      } catch {
        if (active) {
          setAdmin(null);
          if (redirectIfUnauthenticated) {
            router.replace('/login');
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    checkSession();
    return () => {
      active = false;
    };
  }, [redirectIfUnauthenticated, router]);

  return { admin, setAdmin, loading };
}
