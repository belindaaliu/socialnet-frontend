import { useEffect, useState } from "react";
import api from "../services/api";
import { Link } from "react-router-dom";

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

  const acceptRequest = async (actorId, notificationId) => {
  try {
    await api.patch(`/friends/accept/${actorId}`);

    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notificationId
          ? { ...n, handled: true, type: "friend_confirmed" }
          : n
      )
    );
  } catch (err) {
    console.error("Accept failed", err);
  }
};



  const declineRequest = async (actorId, notificationId) => {
    try {
      await api.delete(`/friends/decline/${actorId}`);
      // Mark the notification as handled
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId ? { ...n, handled: true } : n
        )
      );
    } catch (err) {
      console.error("Decline failed", err);
    }
  };

  if (loading) return <div className="text-center mt-5">Loading notifications...</div>;

  return (
    <div className="container py-5">
      <h2 className="mb-4 text-center">Notifications</h2>
      <div className="list-group shadow-sm">
        {notifications.length === 0 && (
          <div className="list-group-item text-center text-muted">No notifications</div>
        )}

        {notifications.map((n) => (
          <div key={n.id} className="list-group-item d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center">
            {/* Profile Picture */}
            <Link to={`/profile/${n.actor?.id}`}>
              <img
                src={n.actor?.profilePic || "/default-avatar.png"}
                alt="profile"
                className="rounded-circle me-2"
                style={{ width: "40px", height: "40px", objectFit: "cover" }}
              />
            </Link>
            
            <div>
              <strong>
                <Link to={`/profile/${n.actor?.id}`}>{n.actor?.username}</Link>
              </strong>{" "}
              {renderNotificationText(n)}
            </div>
            </div>
            {/* Friend request actions */}
            {n.type === "friend_request" && n.friendship?.status === "pending" && (
              <div className="btn-group">
                <button className="btn btn-sm btn-success" onClick={() => acceptRequest(n.actor.id, n.id)}>Accept</button>
                <button className="btn btn-sm btn-outline-danger" onClick={() => declineRequest(n.actor.id, n.id)}>Delete</button>
              </div>
            )}

            {!n.is_read && <span className="badge bg-primary rounded-pill">New</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

// Helper to render notification text
function renderNotificationText(n) {
  const time = timeAgo(n.createdAt);
  switch (n.type) {
    case "post_like":
      return <>liked your <a href={`/posts/${n.post?.id}`}>post</a> <span className="text-muted ms-2"> {time}</span> </>;
    case "comment":
      return <>commented on your <a href={`/posts/${n.post?.id}#comment-${n.comment?.id}`}>post</a> <span className="text-muted ms-2"> {time}</span> </>;
    case "reply":
      return <>replied to your <a href={`/posts/${n.post?.id}#comment-${n.comment?.id}`}>comment</a> <span className="text-muted ms-2"> {time}</span> </>;
    case "friend_request":
      if (n.friendship?.status === "accepted") {
        return <>confirmed your friend request <span className="text-muted ms-2"> {time}</span> </>;
      }
      return <>sent you a <span className="text-primary">friend request</span> <span className="text-muted ms-2"> {time}</span></>;
  case "friend_confirmed":
  return <>confirmed your friend request <span className="text-muted ms-2"> {time}</span> </>;
    default:
      return "did something";
  }
}

function truncateWords(text, limit = 10) {
  if (!text) return "";
  const words = text.split(/\s+/);
  if (words.length <= limit) return text;
  return words.slice(0, limit).join(" ") + " ...";
}

function timeAgo(date) {
  const now = new Date();
  const past = new Date(date);
  const diff = (now - past) / 1000; // seconds

  const seconds = Math.floor(diff);
  const minutes = Math.floor(diff / 60);
  const hours   = Math.floor(diff / 3600);
  const days    = Math.floor(diff / 86400);
  const weeks   = Math.floor(diff / (86400 * 7));
  const months  = Math.floor(diff / (86400 * 30));
  const years   = Math.floor(diff / (86400 * 365));

  const plural = (value, unit) => `${value} ${unit}${value === 1 ? "" : "s"} ago`;

  if (seconds < 60) return plural(seconds, "second");
  if (minutes < 60) return plural(minutes, "minute");
  if (hours < 24)   return plural(hours, "hour");
  if (days < 7)     return plural(days, "day");
  if (weeks < 4)    return plural(weeks, "week");
  if (months < 12)  return plural(months, "month");
  return plural(years, "year");
}

