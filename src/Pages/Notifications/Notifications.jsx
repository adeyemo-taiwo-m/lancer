import React, { useState, useEffect } from 'react';
import { Mail, CheckCircle, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { socket, isSocketConnected } from '../../Components/socket';
import useAxiosPrivate from '../../Components/axios/useAxiosPrivate';

const Notifications = () => {
  const navigate = useNavigate();
  const axiosPrivate = useAxiosPrivate();
  
  // State to hold the notifications data fetched from the API
  const [notifications, setNotifications] = useState([]);
  // State to track if the data is being loaded
  const [loading, setLoading] = useState(true);
  // State to handle any errors during the API call
  const [error, setError] = useState(null);
  // State to track socket connection
  const [socketConnected, setSocketConnected] = useState(isSocketConnected());

  // Click handler for interview routing
  const handleNotificationClick = (notification) => {
    if (notification.type === 'interview') {
      navigate('/job-interview', { 
        state: { 
          recipient_id: notification.anc,
          chat_type: notification.anc
        } 
      });
    }
  };

  useEffect(() => {
    // Define an asynchronous function to fetch the data
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await axiosPrivate.get('notifications');
        const data = response.data || {};
        const list = Array.isArray(data.notifications) ? data.notifications : [];
        
        // Transform the notifications to add missing properties with defaults
        const transformedNotifications = list.map((notification) => ({
          ...notification,
          read: Boolean(notification.is_read ?? notification.read ?? false),
          time: notification.created_at || notification.createdAt || notification.time || 'Just now',
        }));
        
        setNotifications(transformedNotifications);
      } catch (err) {
        setError(err?.response?.data?.error_message || err?.response?.data?.message || err.message || 'Failed to load notifications');
      } finally {
        setLoading(false);
      }
    };

    // Set up socket event listeners
    const setupSocketListeners = () => {
      if (!socket) return null;

      // Event handler functions
      const handleConnect = () => {
        setSocketConnected(true);
      };

      const handleDisconnect = () => {
        setSocketConnected(false);
      };

      const handleConnectError = () => {
        setSocketConnected(false);
      };

      // Listen for real-time notifications
      const handleClientNotification = (newNotification) => {
        const transformedNotification = {
          ...newNotification,
          read: Boolean(newNotification?.is_read ?? false),
          time: newNotification?.created_at || newNotification?.createdAt || 'Just now',
        };

        setNotifications((prevNotifications) => [transformedNotification, ...prevNotifications]);
        
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(getNotificationTitle(newNotification.type), {
            body: newNotification.message,
            icon: '/favicon.ico',
          });
        }
      };

      socket.on('connect', handleConnect);
      socket.on('disconnect', handleDisconnect);
      socket.on('connect_error', handleConnectError);
      socket.on('client_notification', handleClientNotification);

      setSocketConnected(Boolean(socket.connected));

      return () => {
        socket.off('connect', handleConnect);
        socket.off('disconnect', handleDisconnect);
        socket.off('connect_error', handleConnectError);
        socket.off('client_notification', handleClientNotification);
      };
    };

    fetchNotifications();

    const cleanupSocket = setupSocketListeners();

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    return () => {
      if (cleanupSocket) {
        cleanupSocket();
      }
    };
  }, [axiosPrivate]);

  // Helper function to get the correct icon and color based on notification type
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'interview':
        return { icon: <Mail size={20} />, iconColor: 'text-blue-500', bgColor: 'bg-blue-50' };
      case 'payment':
        return { icon: <CheckCircle size={20} />, iconColor: 'text-green-500', bgColor: 'bg-green-50' };
      default:
        return { icon: <Info size={20} />, iconColor: 'text-gray-500', bgColor: 'bg-gray-50' };
    }
  };

  // Helper function to get notification title based on type
  const getNotificationTitle = (type) => {
    switch (type) {
      case 'interview':
        return 'Job Interview Request';
      case 'payment':
        return 'Payment Notification';
      default:
        return 'System Notification';
    }
  };
  
  // Conditional rendering based on loading and error states
  if (loading) {
    return (
      <div className="p-6 text-center text-gray-500">
        Loading notifications...
        {/* Optional: Show socket connection status */}
        <div className="mt-2 text-xs">
          Socket: <span className={socketConnected ? 'text-green-500' : 'text-red-500'}>
            {socketConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>
    );
  }

  if (error) {
    return <div className="p-6 text-center text-red-500">Error: {error}</div>;
  }

  if (!notifications || notifications.length === 0) {
    return (
      <div className="flex flex-col h-full bg-gray-50">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Notifications</h2>
            {/* Real-time status indicator */}
            <div className="flex items-center text-sm">
              <div className={`w-2 h-2 rounded-full mr-2 ${socketConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-gray-500">
                {socketConnected ? 'Live' : 'Offline'}
              </span>
            </div>
          </div>
          <div className="text-center text-gray-500 py-8">
            <Info size={48} className="mx-auto mb-4 text-gray-300" />
            <p>No notifications yet</p>
          </div>
        </div>
      </div>
    );
  }

  const unreadNotifications = notifications.filter(n => !n.read);

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Notifications</h2>
          {/* Real-time status indicator */}
          <div className="flex items-center text-sm">
            <div className={`w-2 h-2 rounded-full mr-2 ${socketConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="text-gray-500">
              {socketConnected ? 'Live' : 'Offline'}
            </span>
          </div>
        </div>
        
        {/* Unread Notifications Section */}
        {unreadNotifications.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">
              Unread ({unreadNotifications.length})
            </h3>
            <div className="space-y-4">
              {unreadNotifications.map((notification, index) => {
                const { icon, iconColor, bgColor } = getNotificationIcon(notification.type);
                return (
                  <div 
                    key={`unread-${index}`}
                    className={`flex items-start p-4 rounded-lg shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-shadow ${bgColor}`}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className={`flex-shrink-0 p-2 rounded-full ${bgColor} mr-4`}>
                      {React.cloneElement(icon, { className: iconColor })}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <p className="font-semibold text-gray-900">
                          {getNotificationTitle(notification.type)}
                        </p>
                        <span className="text-xs text-gray-500">{notification.time}</span>
                      </div>
                      <p className="text-sm text-gray-600">{notification.message}</p>
                      {notification.type === 'interview' && (
                        <p className="text-xs text-blue-600 mt-1">Click to start interview</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* All Notifications Section */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">All Notifications</h3>
          <div className="space-y-4">
            {notifications.map((notification, index) => {
              const { icon, iconColor, bgColor } = getNotificationIcon(notification.type);
              return (
                <div 
                  key={`all-${index}`}
                  className={`flex items-start p-4 rounded-lg border border-gray-100 cursor-pointer transition-colors duration-200 ${
                    notification.read ? 'bg-white hover:bg-gray-50' : `${bgColor} hover:shadow-md`
                  }`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="flex-shrink-0 p-2 rounded-full mr-4">
                    {React.cloneElement(icon, { className: iconColor })}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <p className={`font-semibold ${notification.read ? 'text-gray-600' : 'text-gray-900'}`}>
                        {getNotificationTitle(notification.type)}
                      </p>
                      <span className="text-xs text-gray-500">{notification.time}</span>
                    </div>
                    <p className="text-sm text-gray-500">{notification.message}</p>
                    {notification.type === 'interview' && !notification.read && (
                      <p className="text-xs text-blue-600 mt-1">Click to start interview</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notifications;