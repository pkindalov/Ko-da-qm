import { useEffect } from 'react';
import type { QueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

export const useClearCacheOnSignOut = (queryClient: QueryClient) => {
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') queryClient.clear();
    });
    return () => subscription.unsubscribe();
  }, [queryClient]);
};
