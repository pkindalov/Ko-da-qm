import { useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { supabase } from '../../../lib/supabase';
import { useCurrentUserId } from '../../../shared/hooks/useCurrentUserId';
import type { Notification, Language } from '../../../shared/types';

const NOTIFICATION_FETCH_LIMIT = 20;
const NO_NOTIFICATIONS: Notification[] = [];

const mapRow = (row: Record<string, unknown>): Notification => ({
  id: row.id as string,
  actorId: row.actor_id as string | null,
  type: row.type as Notification['type'],
  entityId: row.entity_id as string | null,
  entityType: row.entity_type as string | null,
  isRead: row.is_read as boolean,
  createdAt: row.created_at as string,
  actorName: (row.actor as { name: string } | null)?.name ?? null,
});

const fetchNotifications = async (): Promise<Notification[]> => {
  const { data, error } = await supabase
    .from('notifications')
    .select('id, actor_id, type, entity_id, entity_type, is_read, created_at, actor:users!actor_id(name)')
    .order('created_at', { ascending: false })
    .limit(NOTIFICATION_FETCH_LIMIT);

  if (error) {
    console.error('loadNotifications error:', error);
    throw error;
  }
  return (data ?? []).map(row => mapRow(row as unknown as Record<string, unknown>));
};

interface NotificationAction {
  name: string;
  applyToCache: (current: Notification[]) => Notification[];
  persist: () => PromiseLike<{ error: Error | null }>;
}

export const useNotifications = (lang: Language) => {
  const queryClient = useQueryClient();
  const langRef = useRef(lang);
  useEffect(() => { langRef.current = lang; }, [lang]);

  const { currentUserId } = useCurrentUserId();
  const queryKey = ['notifications', currentUserId];

  const { data: notifications = NO_NOTIFICATIONS } = useQuery<Notification[]>({
    queryKey,
    queryFn: fetchNotifications,
    enabled: currentUserId !== '',
  });

  useEffect(() => {
    if (currentUserId === '') return;

    const channel = supabase
      .channel(`notifications:${currentUserId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `recipient_id=eq.${currentUserId}` },
        () => {
          queryClient.invalidateQueries({ queryKey: ['notifications', currentUserId] });
          toast(langRef.current === 'en' ? 'You have a new notification' : 'Имате ново известие');
        },
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [currentUserId, queryClient]);

  const { mutate: runAction } = useMutation({
    mutationFn: async ({ persist }: NotificationAction) => {
      const { error } = await persist();
      if (error) throw error;
    },
    onMutate: async ({ applyToCache }) => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<Notification[]>(queryKey, (current = NO_NOTIFICATIONS) => applyToCache(current));
    },
    onError: (error, { name }) => {
      console.error(`${name} error:`, error);
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const setReadState = (name: string, ids: string[], isRead: boolean, persist: () => PromiseLike<{ error: Error | null }>) => {
    if (ids.length === 0) return;
    runAction({
      name,
      applyToCache: current => current.map(n => ids.includes(n.id) ? { ...n, isRead } : n),
      persist,
    });
  };

  const markAsRead = (id: string) =>
    setReadState('markAsRead', [id], true, () => supabase.from('notifications').update({ is_read: true }).eq('id', id));

  const markAsUnread = (id: string) =>
    setReadState('markAsUnread', [id], false, () => supabase.from('notifications').update({ is_read: false }).eq('id', id));

  const markAllAsRead = () => {
    const unreadIds = notifications.filter(n => !n.isRead).map(n => n.id);
    setReadState('markAllAsRead', unreadIds, true, () => supabase.from('notifications').update({ is_read: true }).in('id', unreadIds));
  };

  const markAllAsUnread = () => {
    const readIds = notifications.filter(n => n.isRead).map(n => n.id);
    setReadState('markAllAsUnread', readIds, false, () => supabase.from('notifications').update({ is_read: false }).in('id', readIds));
  };

  const deleteNotification = (id: string) =>
    runAction({
      name: 'deleteNotification',
      applyToCache: current => current.filter(n => n.id !== id),
      persist: () => supabase.from('notifications').delete().eq('id', id),
    });

  const deleteAllNotifications = () => {
    const allIds = notifications.map(n => n.id);
    if (allIds.length === 0) return;
    runAction({
      name: 'deleteAllNotifications',
      applyToCache: () => NO_NOTIFICATIONS,
      persist: () => supabase.from('notifications').delete().in('id', allIds),
    });
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return { notifications, unreadCount, markAsRead, markAllAsRead, markAsUnread, markAllAsUnread, deleteNotification, deleteAllNotifications };
};
