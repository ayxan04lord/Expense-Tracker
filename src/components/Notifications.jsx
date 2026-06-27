import { useApp } from '../context/AppContext';

const Notifications = () => {
  const { notifications, dismissNotification } = useApp();

  if (notifications.length === 0) return null;

  return (
    <div className="notifications-container">
      {notifications.map((n) => (
        <div key={n.id} className={`notification notification-${n.type}`}>
          <span className="notification-msg">{n.message}</span>
          <button className="notification-close" onClick={() => dismissNotification(n.id)}>✕</button>
        </div>
      ))}
    </div>
  );
};

export default Notifications;
