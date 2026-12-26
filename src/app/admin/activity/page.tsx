'use client';

import { useState, useEffect } from 'react';
import { getRecentActivity } from '@/lib/activityLogger';
import { History, Clock, User, Edit, Plus, Trash2, Heart, Star } from 'lucide-react';

export default function ActivityHistory() {
  const [activities, setActivities] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadActivities();
  }, []);

  const loadActivities = async () => {
    setIsLoading(true);
    try {
      const data = await getRecentActivity(100);
      setActivities(data);
    } catch (error) {
      console.error('Failed to load activities:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'item_added':
        return <Plus style={{ width: '16px', height: '16px', color: '#10b981' }} />;
      case 'item_edited':
        return <Edit style={{ width: '16px', height: '16px', color: '#3b82f6' }} />;
      case 'item_deleted':
        return <Trash2 style={{ width: '16px', height: '16px', color: '#ef4444' }} />;
      case 'rating_changed':
        return <Star style={{ width: '16px', height: '16px', color: '#f59e0b' }} />;
      case 'favorite_toggled':
        return <Heart style={{ width: '16px', height: '16px', color: '#ec4899' }} />;
      default:
        return <History style={{ width: '16px', height: '16px', color: '#9ca3af' }} />;
    }
  };

  const formatAction = (action: string) => {
    return action
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{
          fontSize: 'clamp(24px, 4vw, 32px)',
          fontWeight: 'bold',
          color: '#ffffff',
          marginBottom: '8px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <History style={{ width: '32px', height: '32px', color: '#6366f1' }} />
          Activity History
        </h1>
        <p style={{ color: '#9ca3af', margin: 0 }}>
          Track all administrative changes
        </p>
      </div>

      {isLoading ? (
        <div style={{ padding: '24px', color: '#9ca3af' }}>Loading activity...</div>
      ) : activities.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '64px 24px',
          color: '#9ca3af',
        }}>
          No activity recorded yet. Actions will appear here once you start managing your catalog.
        </div>
      ) : (
        <div style={{
          backgroundColor: '#1a1a2e',
          border: '1px solid #1e293b',
          borderRadius: '12px',
          overflow: 'hidden',
        }}>
          <div style={{ padding: '16px', borderBottom: '1px solid #1e293b' }}>
            <div style={{ fontSize: '14px', color: '#9ca3af' }}>
              Showing {activities.length} recent activities
            </div>
          </div>

          {activities.map((activity) => (
            <div
              key={activity.id}
              style={{
                padding: '16px',
                borderBottom: '1px solid #1e293b',
                display: 'flex',
                gap: '16px',
                alignItems: 'flex-start',
              }}
            >
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                backgroundColor: '#0f172a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                {getActionIcon(activity.action)}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '15px', fontWeight: '600', color: '#ffffff' }}>
                    {formatAction(activity.action)}
                  </span>
                  {activity.item_type && (
                    <span style={{
                      backgroundColor: '#0f172a',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      color: '#9ca3af',
                      textTransform: 'capitalize',
                    }}>
                      {activity.item_type}
                    </span>
                  )}
                </div>

                {activity.item_id && (
                  <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '4px' }}>
                    Item ID: {activity.item_id}
                  </div>
                )}

                {activity.changed_fields && activity.changed_fields.length > 0 && (
                  <div style={{ fontSize: '13px', color: '#9ca3af', marginBottom: '8px' }}>
                    Changed: {activity.changed_fields.join(', ')}
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '13px', color: '#64748b' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <User style={{ width: '14px', height: '14px' }} />
                    {activity.performed_by}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock style={{ width: '14px', height: '14px' }} />
                    {formatDate(activity.performed_at)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
