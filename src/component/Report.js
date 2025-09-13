import React, { useEffect, useState } from "react";
import { supabase, getCurrentUser } from "../service/api";
import "./Report.css";

const Report = () => {
  const [user, setUser] = useState(null);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState("all"); // all, week, month, year

  useEffect(() => {
    const fetchUserAndReminders = async () => {
      const currentUser = await getCurrentUser();
      if (!currentUser) return;
      setUser(currentUser);

      const { data, error } = await supabase
        .from("reminders")
        .select("*")
        .eq("user_id", currentUser.id)
        .order("time", { ascending: false });

      if (error) console.error("Error fetching reminders:", error);
      else setReminders(data);

      setLoading(false);
    };

    fetchUserAndReminders();
  }, []);

  // Get start and end dates for filters
  const getDateRange = (filter) => {
    const now = new Date();
    let startDate = new Date(0); // Beginning of time for "all"
    
    if (filter === "week") {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 7);
    } else if (filter === "month") {
      startDate = new Date(now);
      startDate.setMonth(now.getMonth() - 1);
    } else if (filter === "year") {
      startDate = new Date(now);
      startDate.setFullYear(now.getFullYear() - 1);
    }
    
    return { startDate, endDate: now };
  };

  // Filter reminders based on time selection
  const filteredReminders = reminders.filter(reminder => {
    if (timeFilter === "all") return true;
    
    const reminderDate = new Date(reminder.time);
    const { startDate, endDate } = getDateRange(timeFilter);
    
    return reminderDate >= startDate && reminderDate <= endDate;
  });

  // Calculate statistics based on filtered reminders
  const totalReminders = filteredReminders.length;
  const completedReminders = filteredReminders.filter(r => r.taken).length;
  const pendingReminders = totalReminders - completedReminders;
  const completionRate = totalReminders > 0 ? Math.round((completedReminders / totalReminders) * 100) : 0;

  // Get recent activity (last 5 reminders)
  const recentActivity = filteredReminders.slice(0, 5);

  if (loading) {
    return (
      <div className="reports-loading">
        <div className="loading-spinner"></div>
        <p>Loading your reports...</p>
      </div>
    );
  }

  if (!reminders.length) {
    return (
      <div className="reports-empty">
        <div className="empty-icon">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
            <path d="M13,9H18.5L13,3.5V9M6,2H14L20,8V20A2,2 0 0,1 18,22H6C4.89,22 4,21.1 4,20V4C4,2.89 4.89,2 6,2M7,20H9V14H7V20M11,20H13V12H11V20M15,20H17V16H15V20Z" />
          </svg>
        </div>
        <h2>No reports yet!</h2>
        <p>Create some reminders to see your reports and analytics</p>
      </div>
    );
  }

  return (
    <div className="reports-container">
      <div className="reports-header">
        <h1>Analytics & Reports</h1>
        <p>Track your reminder activity and performance</p>
        
        <div className="filter-info">
          Showing data for: <span className="filter-label">{timeFilter === "all" ? "All Time" : 
                              timeFilter === "year" ? "Past Year" : 
                              timeFilter === "month" ? "Past Month" : "Past Week"}</span>
          {totalReminders === 0 && filteredReminders.length === 0 && reminders.length > 0 && (
            <span className="no-data-warning">No data for this time period</span>
          )}
        </div>
      </div>

      {/* Time Filter */}
      <div className="time-filter">
        <button 
          className={timeFilter === "all" ? "active" : ""}
          onClick={() => setTimeFilter("all")}
        >
          All Time
        </button>
        <button 
          className={timeFilter === "year" ? "active" : ""}
          onClick={() => setTimeFilter("year")}
        >
          This Year
        </button>
        <button 
          className={timeFilter === "month" ? "active" : ""}
          onClick={() => setTimeFilter("month")}
        >
          This Month
        </button>
        <button 
          className={timeFilter === "week" ? "active" : ""}
          onClick={() => setTimeFilter("week")}
        >
          This Week
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon total">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12,22A2,2 0 0,1 10,20A2,2 0 0,1 12,18A2,2 0 0,1 14,20A2,2 0 0,1 12,22M13,2V3C13,7.03 15.16,10.5 18.5,11.5C18.76,11.57 19,11.71 19,12V13.5C19,13.77 18.77,14 18.5,14H18C17.71,14 17.5,13.79 17.5,13.5V12.5C15.34,12 13.85,9.73 13.19,7H15.5C15.77,7 16,6.77 16,6.5V5.5C16,5.23 15.77,5 15.5,5H13V4L11,4.5V5.5H8.5C8.23,5.5 8,5.73 8,6V7C8,7.27 8.23,7.5 8.5,7.5H10.81C10.15,9.73 8.66,12 6.5,12.5V13.5C6.5,13.79 6.29,14 6,14H5.5C5.23,14 5,13.77 5,13.5V12C5,11.71 5.24,11.57 5.5,11.5C8.84,10.5 11,7.03 11,3V2H13Z" />
            </svg>
          </div>
          <div className="stat-info">
            <h3>{totalReminders}</h3>
            <p>Total Reminders</p>
            <span className="stat-subtext">{timeFilter !== "all" && `in ${timeFilter}`}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon completed">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z" />
            </svg>
          </div>
          <div className="stat-info">
            <h3>{completedReminders}</h3>
            <p>Completed</p>
            <span className="stat-subtext">
              {totalReminders > 0 ? `${completionRate}% completion rate` : 'No data'}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon pending">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20M12.5,7H11V13L16.2,16.2L17,15L12.5,12.2V7Z" />
            </svg>
          </div>
          <div className="stat-info">
            <h3>{pendingReminders}</h3>
            <p>Pending</p>
            <span className="stat-subtext">
              {totalReminders > 0 ? `${Math.round((pendingReminders / totalReminders) * 100)}% pending` : 'No data'}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon rate">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12,2L15.09,8.26L22,9.27L17,14.14L18.18,21.02L12,17.77L5.82,21.02L7,14.14L2,9.27L8.91,8.26L12,2Z" />
            </svg>
          </div>
          <div className="stat-info">
            <h3>{completionRate}%</h3>
            <p>Completion Rate</p>
            <span className="stat-subtext">
              {totalReminders > 0 ? `${completedReminders}/${totalReminders} tasks` : 'No data'}
            </span>
          </div>
        </div>
      </div>

      {/* Completion Chart */}
      {totalReminders > 0 && (
        <div className="completion-chart">
          <h3>Completion Progress</h3>
          <div className="chart-bar">
            <div 
              className="chart-fill" 
              style={{ width: `${completionRate}%` }}
            >
              <span>{completionRate}%</span>
            </div>
          </div>
          <div className="chart-labels">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>
      )}

      {/* Recent Activity */}
      {recentActivity.length > 0 && (
        <div className="recent-activity">
          <h3>Recent Activity</h3>
          <div className="activity-list">
            {recentActivity.map(reminder => (
              <div key={reminder.id} className="activity-item">
                <div className="activity-icon">
                  {reminder.taken ? (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20M12.5,7H11V13L16.2,16.2L17,15L12.5,12.2V7Z" />
                    </svg>
                  )}
                </div>
                <div className="activity-details">
                  <h4>{reminder.title}</h4>
                  <p>{new Date(reminder.time).toLocaleDateString()}</p>
                </div>
                <div className={`activity-status ${reminder.taken ? 'completed' : 'pending'}`}>
                  {reminder.taken ? 'Completed' : 'Pending'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detailed Reports Table */}
      <div className="reports-table-container">
        <h3>Detailed Report ({filteredReminders.length} items)</h3>
        {filteredReminders.length > 0 ? (
          <div className="reports-table">
            <div className="table-header">
              <div className="table-cell">Title</div>
              <div className="table-cell">Description</div>
              <div className="table-cell">Time</div>
              <div className="table-cell">Status</div>
            </div>
            {filteredReminders.map(reminder => (
              <div key={reminder.id} className="table-row">
                <div className="table-cell" data-label="Title">
                  {reminder.title}
                </div>
                <div className="table-cell" data-label="Description">
                  {reminder.description || '-'}
                </div>
                <div className="table-cell" data-label="Time">
                  {new Date(reminder.time).toLocaleString()}
                </div>
                <div className="table-cell" data-label="Status">
                  <span className={`status-badge ${reminder.taken ? 'completed' : 'pending'}`}>
                    {reminder.taken ? 'Taken' : 'Pending'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-data-message">
            <p>No reminders found for the selected time period.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Report;