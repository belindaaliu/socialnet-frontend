import { useEffect, useState } from "react";
import api from "../services/api"; // your axios wrapper

export default function NotificationPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await api.get("/notifications");
        setNotifications(res.data.notifications);
        setLoading(false);

        // Mark all as read once user opens the page
        await api.patch("/notifications/read-all");
      } catch (err) {
        console.error("Failed to load notifications", err);
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  if (loading) {
    return <div className="text-center mt-5">Loading notifications...</div>;
  }

  return (
    <div className="container py-5">
      <h2 className="mb-4 text-center">Notifications</h2>
      <div className="list-group shadow-sm">
        {notifications.length === 0 && (
          <div className="list-group-item text-center text-muted">
            No notifications
          </div>
        )}
        {notifications.map((n) => (
          <div
            key={n.id}
            className="list-group-item d-flex justify-content-between align-items-center"
          >
            <div>
              <strong>{n.actor?.username}</strong>{" "}
              {renderNotificationText(n)}
              <div className="text-muted small">
                {new Date(n.created_at).toLocaleString()}
              </div>
            </div>
            {!n.is_read && (
              <span className="badge bg-primary rounded-pill">New</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// Helper to render text based on type
function renderNotificationText(n) {
  switch (n.type) {
    case "post_like":
      return "liked your post";
    case "comment":
      return "commented on your post";
    case "reply":
      return "replied to your comment";
    case "friend_request":
      return "sent you a friend request";
    case "friend_confirmed":
      return "accepted your friend request";
    case "friend_new_post":
      return "posted something new";
    default:
      return "did something";
  }
}
