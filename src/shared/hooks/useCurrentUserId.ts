import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';

const fetchCurrentUserId = async (): Promise<string> => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.user?.id ?? '';
  } catch (err) {
    console.error('getSession error:', err);
    return '';
  }
};

export const useCurrentUserId = () => {
  const { data: currentUserId = '', isPending } = useQuery<string>({
    queryKey: ['currentUserId'],
    queryFn: fetchCurrentUserId,
  });
  return { currentUserId, isPending };
};
