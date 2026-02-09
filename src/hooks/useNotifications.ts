import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

export interface Notification {
  id: string;
  type: 'test_completed' | 'test_scored';
  participant_name: string;
  test_session_id: string;
  created_at: string;
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    // Fetch initial notifications
    fetchNotifications();

    // Subscribe to real-time updates for test completions
    const channel = supabase
      .channel('test_completions')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'test_sessions',
          filter: 'status=eq.scored',
        },
        (payload) => {
          handleNewNotification(payload.new);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const { data, error } = await supabase
        .from('test_sessions')
        .select(`
          id,
          status,
          completed_at,
          participant:participants (
            name
          )
        `)
        .eq('status', 'scored')
        .eq('review_status', 'pending')
        .order('completed_at', { ascending: false })
        .limit(10);

      if (error) throw error;

      const notifs: Notification[] = (data || []).map((session: any) => ({
        id: session.id,
        type: 'test_completed',
        participant_name: session.participant?.name || 'Unknown',
        test_session_id: session.id,
        created_at: session.completed_at,
      }));

      setNotifications(notifs);
      setUnreadCount(notifs.length);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const handleNewNotification = async (session: any) => {
    // Fetch participant name
    const { data: participant } = await supabase
      .from('participants')
      .select('name')
      .eq('id', session.participant_id)
      .single();

    const newNotif: Notification = {
      id: session.id,
      type: 'test_completed',
      participant_name: participant?.name || 'Unknown',
      test_session_id: session.id,
      created_at: session.completed_at,
    };

    setNotifications((prev) => [newNotif, ...prev.slice(0, 9)]);
    setUnreadCount((prev) => prev + 1);
  };

  const markAsRead = () => {
    setUnreadCount(0);
  };

  return {
    notifications,
    unreadCount,
    markAsRead,
    refreshNotifications: fetchNotifications,
  };
}
