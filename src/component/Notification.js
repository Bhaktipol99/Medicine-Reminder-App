import React, { useEffect, useState } from "react";
import { supabase, getCurrentUser } from "../service/api";
import "./Notification.css";

const Notification = () => {
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all, pending, overdue

  useEffect(() => {
    const fetchNotifications = async () => {
      const currentUser = await getCurrentUser();
      if (!currentUser) return;
      setUser(currentUser);

      const now = new Date().toISOString();

      // Fetch all reminders for this user, both pending and overdue
      const { data, error } = await supabase
        .from("reminders")
        .select("*")
        .eq("user_id", currentUser.id)
        .eq("taken", false)
        .order("time", { ascending: true });

      if (error) {
        console.error("Error fetching notifications:", error);
      } else {
        setNotifications(data);
      }

      setLoading(false);
    };

    fetchNotifications();

    // Set up real-time subscription
    const subscription = supabase
      .channel('reminder-changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'reminders' }, 
        fetchNotifications
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const markAsTaken = async (id) => {
    const { error } = await supabase
      .from("reminders")
      .update({ taken: true })
      .eq("id", id);
    
    if (!error) {
      setNotifications(notifications.filter(note => note.id !== id));
    }
  };

  const snoozeReminder = async (id) => {
    const reminder = notifications.find(note => note.id === id);
    const newTime = new Date(new Date(reminder.time).getTime() + 10 * 60000).toISOString();
    
    const { error } = await supabase
      .from("reminders")
      .update({ time: newTime })
      .eq("id", id);
    
    if (!error) {
      setNotifications(notifications.map(note => 
        note.id === id ? {...note, time: newTime} : note
      ));
    }
  };

  const getReminderStatus = (reminderTime) => {
    const now = new Date();
    const reminderDate = new Date(reminderTime);
    return reminderDate > now ? "pending" : "overdue";
  };

  // Calculate notification counts
  const pendingCount = notifications.filter(n => getReminderStatus(n.time) === "pending").length;
  const overdueCount = notifications.filter(n => getReminderStatus(n.time) === "overdue").length;
  const totalCount = notifications.length;

  const filteredNotifications = notifications.filter(note => {
    if (filter === "all") return true;
    return getReminderStatus(note.time) === filter;
  });

  if (loading) return (
    <div className="loading-container">
      <div className="pulse-animation">
        <div className="medicine-bottle"></div>
        <div className="medicine-pill"></div>
        <div className="medicine-pill"></div>
      </div>
      <p className="loading-text">Loading your reminders...</p>
    </div>
  );

  return (
    <div className="notifications-creative">
      <div className="notification-header">
        <h1>
          <span className="icon-bell">
            🔔
            {totalCount > 0 && (
              <span className="bell-counter">{totalCount}</span>
            )}
          </span>
          Medication Reminders
        </h1>
        <p>Hello, {user?.email}</p>
      </div>

      <div className="status-filters">
        <button 
          className={filter === "all" ? "active" : ""}
          onClick={() => setFilter("all")}
        >
          All Reminders {totalCount > 0 && `(${totalCount})`}
        </button>
        <button 
          className={filter === "pending" ? "active" : ""}
          onClick={() => setFilter("pending")}
        >
          Pending {pendingCount > 0 && `(${pendingCount})`}
        </button>
        <button 
          className={filter === "overdue" ? "active" : ""}
          onClick={() => setFilter("overdue")}
        >
          Overdue {overdueCount > 0 && `(${overdueCount})`}
        </button>
      </div>

      {filteredNotifications.length === 0 ? (
        <div className="empty-state">
          <div className="celebrate-icon">🎉</div>
          <h2>No {filter !== "all" ? filter : ""} reminders!</h2>
          <p>You're all caught up with your medication schedule</p>
        </div>
      ) : (
        <>
          <div className="notifications-list creative">
            {filteredNotifications.map((note) => {
              const status = getReminderStatus(note.time);
              return (
                <div key={note.id} className={`notification-card ${status}`}>
                  <div className={`status-indicator ${status}`}>
                    {status === "pending" ? "⏰" : "⚠️"}
                  </div>
                  <div className="notification-content">
                    <h3>{note.title}</h3>
                    <p>{note.description}</p>
                    <div className="notification-time">
                      <span className="time-icon">📅</span>
                      {new Date(note.time).toLocaleString()}
                    </div>
                    <div className={`status-badge ${status}`}>
                      {status.toUpperCase()}
                    </div>
                  </div>
                  <div className="notification-actions">
                    {status === "overdue" && (
                      <>
                        <button 
                          className="btn-taken"
                          onClick={() => markAsTaken(note.id)}
                        >
                          Taken
                        </button>
                        <button 
                          className="btn-snooze"
                          onClick={() => snoozeReminder(note.id)}
                        >
                          Snooze
                        </button>
                      </>
                    )}
                    {status === "pending" && (
                      <button 
                        className="btn-dismiss"
                        onClick={() => markAsTaken(note.id)}
                      >
                        Dismiss
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="stats-container">
            <div className="stat">
              <span className="stat-number">{pendingCount}</span>
              <span className="stat-label">Pending</span>
            </div>
            <div className="stat">
              <span className="stat-number">{overdueCount}</span>
              <span className="stat-label">Overdue</span>
            </div>
            <div className="stat">
              <span className="stat-number">{totalCount}</span>
              <span className="stat-label">Total</span>
            </div>
          </div>
        </>
      )}

      <div className="notification-footer">
        <p>Stay on track with your medication schedule</p>
      </div>
    </div>
  );
};

export default Notification;