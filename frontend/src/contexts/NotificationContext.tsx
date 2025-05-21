import React, { createContext, useContext, useEffect, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';

interface Notification {
  type: 'error' | 'warning' | 'info' | 'success';
  message: string;
}


interface NotificationContextType {
  notifications: Notification[];
  addNotification: (notification: Notification) => void;
  removeNotification: (index: number) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Create provider component
export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [socket, setSocket] = useState<WebSocket | null>(null);

  // WebSocket connection
  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8000/ws');
    
    ws.onopen = () => {
      console.log('WebSocket connection established');
    };
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      addNotification({
        type: data.type,
        message: data.message
      });
    };
    
    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
    
    ws.onclose = () => {
      console.log('WebSocket connection closed');
    };
    
    setSocket(ws);
    
    // Clean up on unmount
    return () => {
      ws.close();
    };
  }, []);

  // Add a new notification
  const addNotification = (notification: Notification) => {
    setNotifications((prev) => [...prev, notification]);
  };

  // Remove a notification
  const removeNotification = (index: number) => {
    setNotifications((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <NotificationContext.Provider value={{ notifications, addNotification, removeNotification }}>
      {children}
      <NotificationDisplay />
    </NotificationContext.Provider>
  );
};

// Custom hook for accessing the notification context
export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

// Component to display notifications
const NotificationDisplay: React.FC = () => {
  const { notifications, removeNotification } = useNotification();

  return (
    <>
      {notifications.map((notification, index) => (
        <Snackbar
          key={index}
          open={true}
          autoHideDuration={10000}
          onClose={() => removeNotification(index)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          style={{ bottom: `${index * 60 + 16}px` }}
        >
          <Alert 
            onClose={() => removeNotification(index)} 
            severity={notification.type} 
            sx={{ 
              width: '100%',
              boxShadow: 3,
              borderRadius: 2,
              fontWeight: notification.type === 'error' ? 'medium' : 'normal',
              '& .MuiAlert-icon': {
                fontSize: 24 // Larger icons
              }
            }}
          >
            {notification.message}
          </Alert>
        </Snackbar>
      ))}
    </>
  );
};