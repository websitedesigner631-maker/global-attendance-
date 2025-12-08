'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  CheckCircle2,
  AlertTriangle,
  Info,
  X,
  Check,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type NotificationType = 'success' | 'warning' | 'info';

type Notification = {
  id: number;
  type: NotificationType;
  title: string;
  description: string;
  time: string;
  isRead: boolean;
};

const initialNotifications: Notification[] = [];

const notificationIcons: Record<NotificationType, React.ElementType> = {
  success: CheckCircle2,
  warning: AlertTriangle,
  info: Info,
};

const notificationColors: Record<NotificationType, string> = {
  success: 'text-green-500 bg-green-500/10',
  warning: 'text-yellow-500 bg-yellow-500/10',
  info: 'text-blue-500 bg-blue-500/10',
};

export default function Notifications() {
  const [notifications, setNotifications] = useState(initialNotifications);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAsRead = (id: number) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
  };

  const deleteNotification = (id: number) => {
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  const renderNotification = (notification: Notification) => {
    const Icon = notificationIcons[notification.type];
    return (
      <Card
        key={notification.id}
        className={cn(
          'p-4 flex items-start gap-4 relative',
          !notification.isRead && 'bg-primary/5'
        )}
      >
        <div
          className={cn(
            'rounded-full p-2',
            notificationColors[notification.type]
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold">{notification.title}</h3>
          <p className="text-sm text-muted-foreground">
            {notification.description}
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
            <span>{notification.time}</span>
            {!notification.isRead && (
              <>
                <span>&middot;</span>
                <button
                  onClick={() => markAsRead(notification.id)}
                  className="text-primary hover:underline"
                >
                  Mark as read
                </button>
              </>
            )}
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 h-7 w-7"
          onClick={() => deleteNotification(notification.id)}
        >
          <X className="h-4 w-4" />
        </Button>
      </Card>
    );
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Notifications</h1>
          <p className="text-muted-foreground">
            {unreadCount > 0
              ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}`
              : 'No unread notifications'}
          </p>
        </div>
        <Button variant="link" onClick={markAllAsRead} disabled={unreadCount === 0}>
          <Check className="mr-2 h-4 w-4" />
          Mark all as read
        </Button>
      </div>

      <Tabs defaultValue="all">
        <TabsList className="grid w-full grid-cols-2 max-w-sm">
          <TabsTrigger value="all">All ({notifications.length})</TabsTrigger>
          <TabsTrigger value="unread">Unread ({unreadCount})</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="mt-6 space-y-4">
          {notifications.length > 0 ? (
            notifications.map(renderNotification)
          ) : (
            <p className="text-muted-foreground text-center py-8">No notifications.</p>
          )}
        </TabsContent>
        <TabsContent value="unread" className="mt-6 space-y-4">
          {notifications.filter((n) => !n.isRead).length > 0 ? (
            notifications.filter((n) => !n.isRead).map(renderNotification)
          ) : (
            <p className="text-muted-foreground text-center py-8">No unread notifications.</p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
