import React, { useEffect, useState } from "react";
import {
  getReminders,
  addReminder,
  updateReminder,
  markAsTaken,
  getCurrentUser,
  supabase,
} from "../service/api";
import "./MyReminder.css";

const MyReminder = () => {
  const [reminders, setReminders] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [time, setTime] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [filter, setFilter] = useState("all"); // all, upcoming, completed

  // Fetch reminders
  const fetchReminders = async () => {
    const data = await getReminders();
    setReminders(data || []);
  };

  useEffect(() => {
    fetchReminders();
  }, []);

  // Filter reminders based on selection
  const filteredReminders = reminders.filter(rem => {
    const now = new Date();
    const reminderTime = new Date(rem.time);
    
    if (filter === "upcoming") return !rem.taken && reminderTime > now;
    if (filter === "completed") return rem.taken;
    return true; // "all"
  });

  // Add or Update reminder
  const handleAddOrUpdateReminder = async (e) => {
    e.preventDefault();
    if (!title || !time) return alert("Title and Time are required");

    let result;
    if (editingId) {
      result = await updateReminder(editingId, { title, description, time });
      setEditingId(null);
    } else {
      result = await addReminder(title, description, time);
    }

    if (result?.error) {
      alert(result.error.message || result.error);
    }

    setTitle("");
    setDescription("");
    setTime("");
    setIsFormOpen(false);
    fetchReminders();
  };

  // Edit reminder
  const handleEdit = (rem) => {
    setEditingId(rem.id);
    setTitle(rem.title);
    setDescription(rem.description);
    setTime(new Date(rem.time).toISOString().slice(0, 16));
    setIsFormOpen(true);
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setTime("");
    setIsFormOpen(false);
  };

  // Delete reminder
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this reminder?"
    );
    if (!confirmDelete) return;

    const user = await getCurrentUser();
    if (!user) return;

    const { error } = await supabase
      .from("reminders")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      alert(error.message);
    } else {
      fetchReminders();
    }
  };

  // Mark as taken
  const handleMarkAsTaken = async (id) => {
    const { error } = await markAsTaken(id);
    if (error) alert(error.message);
    fetchReminders();
  };

  // Get time status for styling
  const getTimeStatus = (reminderTime) => {
    const now = new Date();
    const time = new Date(reminderTime);
    const diff = time - now;
    const hoursDiff = diff / (1000 * 60 * 60);
    
    if (hoursDiff < 0) return "past";
    if (hoursDiff < 24) return "urgent";
    if (hoursDiff < 72) return "soon";
    return "future";
  };

  return (
    <div className="reminders-page">
      <div className="reminders-header">
        <h1>My Reminders</h1>
        <p>Never miss an important task or event again</p>
      </div>

      <div className="reminders-controls">
        <div className="filter-buttons">
          <button 
            className={filter === "all" ? "active" : ""} 
            onClick={() => setFilter("all")}
          >
            All Reminders
          </button>
          <button 
            className={filter === "upcoming" ? "active" : ""} 
            onClick={() => setFilter("upcoming")}
          >
            Upcoming
          </button>
          <button 
            className={filter === "completed" ? "active" : ""} 
            onClick={() => setFilter("completed")}
          >
            Completed
          </button>
        </div>
        
        <button 
          className="add-reminder-btn"
          onClick={() => setIsFormOpen(!isFormOpen)}
        >
          {isFormOpen ? (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z" />
            </svg>
          )}
          {isFormOpen ? "Close" : "New Reminder"}
        </button>
      </div>

      {isFormOpen && (
        <div className="reminder-form-container">
          <form onSubmit={handleAddOrUpdateReminder} className="reminder-form">
            <h3>{editingId ? "Edit Reminder" : "Create New Reminder"}</h3>
            
            <div className="form-group">
              <label htmlFor="title">Title *</label>
              <input
                id="title"
                type="text"
                placeholder="What do you need to remember?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                placeholder="Add details about your reminder..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="3"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="time">Date & Time *</label>
              <input
                id="time"
                type="datetime-local"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
              />
            </div>
            
            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {editingId ? "Update Reminder" : "Create Reminder"}
              </button>
              <button type="button" onClick={handleCancelEdit} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="reminders-stats">
        <div className="stat">
          <span className="stat-number">{reminders.length}</span>
          <span className="stat-label">Total</span>
        </div>
        <div className="stat">
          <span className="stat-number">{reminders.filter(r => !r.taken).length}</span>
          <span className="stat-label">Pending</span>
        </div>
        <div className="stat">
          <span className="stat-number">{reminders.filter(r => r.taken).length}</span>
          <span className="stat-label">Completed</span>
        </div>
      </div>

      <div className="reminders-list">
        {filteredReminders.length === 0 ? (
          <div className="empty-state">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12,22A2,2 0 0,1 10,20A2,2 0 0,1 12,18A2,2 0 0,1 14,20A2,2 0 0,1 12,22M13,2V3C13,7.03 15.16,10.5 18.5,11.5C18.76,11.57 19,11.71 19,12V13.5C19,13.77 18.77,14 18.5,14H18C17.71,14 17.5,13.79 17.5,13.5V12.5C15.34,12 13.85,9.73 13.19,7H15.5C15.77,7 16,6.77 16,6.5V5.5C16,5.23 15.77,5 15.5,5H13V4L11,4.5V5.5H8.5C8.23,5.5 8,5.73 8,6V7C8,7.27 8.23,7.5 8.5,7.5H10.81C10.15,9.73 8.66,12 6.5,12.5V13.5C6.5,13.79 6.29,14 6,14H5.5C5.23,14 5,13.77 5,13.5V12C5,11.71 5.24,11.57 5.5,11.5C8.84,10.5 11,7.03 11,3V2H13Z" />
            </svg>
            <h3>No reminders yet</h3>
            <p>Create your first reminder to get started</p>
          </div>
        ) : (
          filteredReminders.map((rem) => (
            <div 
              key={rem.id} 
              className={`reminder-card ${rem.taken ? 'completed' : ''} ${getTimeStatus(rem.time)}`}
            >
              <div className="reminder-indicator"></div>
              
              <div className="reminder-content">
                <div className="reminder-header">
                  <h3>{rem.title}</h3>
                  <span className="reminder-time">
                    {new Date(rem.time).toLocaleString()}
                  </span>
                </div>
                
                {rem.description && (
                  <p className="reminder-description">{rem.description}</p>
                )}
                
                <div className="reminder-actions">
                  {!rem.taken && (
                    <>
                      <button 
                        className="action-btn edit"
                        onClick={() => handleEdit(rem)}
                        title="Edit reminder"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z" />
                        </svg>
                      </button>
                      <button 
                        className="action-btn complete"
                        onClick={() => handleMarkAsTaken(rem.id)}
                        title="Mark as completed"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z" />
                        </svg>
                      </button>
                    </>
                  )}
                  <button 
                    className="action-btn delete"
                    onClick={() => handleDelete(rem.id)}
                    title="Delete reminder"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z" />
                    </svg>
                  </button>
                </div>
                
                {rem.taken && (
                  <div className="completed-badge">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z" />
                    </svg>
                    Completed
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MyReminder;