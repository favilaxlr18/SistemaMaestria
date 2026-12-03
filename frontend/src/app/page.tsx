'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
    } else if (user.rol === 'MECANICO') {
      router.replace('/ordenes');
    } else {
      router.replace('/dashboard');
    }
  }, [user, loading, router]);

  return null;
}
