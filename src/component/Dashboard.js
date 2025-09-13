import React, { useEffect, useState } from "react";
import { Routes, Route, Link, useNavigate, useLocation } from "react-router-dom";
import { getCurrentUser, logoutUser } from "../service/api";
import MyReminders from "./MyReminder";
import Reports from "./Report";
import Notifications from "./Notification";
import Profile from "./Profile";
import "./Dashboard.css";

// Logout Component
const Logout = () => {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate("/login");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <div className="logout-container">
      <div className="logout-content">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
          <path d="M16,17V14H9V10H16V7L21,12L16,17M14,2A2,2 0 0,1 16,4V6H14V4H5V20H14V18H16V20A2,2 0 0,1 14,22H5A2,2 0 0,1 3,20V4A2,2 0 0,1 5,2H14Z" />
        </svg>
        <h2>Logging Out</h2>
        <p>You will be redirected to the login page in {countdown} seconds...</p>
        <button onClick={() => navigate("/login")} className="redirect-now-btn">
          Go to Login Now
        </button>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeItem, setActiveItem] = useState("dashboard");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await getCurrentUser();
      if (!currentUser) navigate("/login");
      else setUser(currentUser);
    };
    fetchUser();
  }, [navigate]);

  useEffect(() => {
    // Set active item based on current path
    const path = location.pathname.split("/").pop() || "dashboard";
    setActiveItem(path);
  }, [location]);

  const handleLogout = async () => {
    await logoutUser();
    navigate("/dashboard/logout");
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const NavItem = ({ to, icon, label, itemKey }) => (
    <Link 
      to={to} 
      className={`nav-item ${activeItem === itemKey ? 'active' : ''}`}
      onClick={() => setActiveItem(itemKey)}
    >
      <span className="nav-icon">{icon}</span>
      <span className="nav-label">{label}</span>
    </Link>
  );

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <div className={`sidebar ${isSidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <div className="logo">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 5.5V7H9V5.5L3 7V9L9 10.5V12L3 13.5V15.5L9 14V16L3 17.5V19.5L9 18V22H15V18L21 19.5V17.5L15 16V14L21 15.5V13.5L15 12V10.5L21 9Z" />
            </svg>
            <h2>RemindMe</h2>
          </div>
          <button className="sidebar-toggle" onClick={toggleSidebar}>
            {isSidebarOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z" />
              </svg>
            )}
          </button>
        </div>

        <div className="user-profile">
          <div className="user-avatar">
            {user?.email?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="user-info">
            <h3>{user?.name || 'User'}</h3>
            <p>{user?.email || 'user@example.com'}</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          <NavItem 
            to="" 
            icon={(
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z" />
              </svg>
            )} 
            label="Dashboard" 
            itemKey="dashboard" 
          />
          
          <NavItem 
            to="reminders" 
            icon={(
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12,22A2,2 0 0,1 10,20A2,2 0 0,1 12,18A2,2 0 0,1 14,20A2,2 0 0,1 12,22M13,2V3C13,7.03 15.16,10.5 18.5,11.5C18.76,11.57 19,11.71 19,12V13.5C19,13.77 18.77,14 18.5,14H18C17.71,14 17.5,13.79 17.5,13.5V12.5C15.34,12 13.85,9.73 13.19,7H15.5C15.77,7 16,6.77 16,6.5V5.5C16,5.23 15.77,5 15.5,5H13V4L11,4.5V5.5H8.5C8.23,5.5 8,5.73 8,6V7C8,7.27 8.23,7.5 8.5,7.5H10.81C10.15,9.73 8.66,12 6.5,12.5V13.5C6.5,13.79 6.29,14 6,14H5.5C5.23,14 5,13.77 5,13.5V12C5,11.71 5.24,11.57 5.5,11.5C8.84,10.5 11,7.03 11,3V2H13Z" />
              </svg>
            )} 
            label="My Reminders" 
            itemKey="reminders" 
          />
          
          <NavItem 
            to="reports" 
            icon={(
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M13,9H18.5L13,3.5V9M6,2H14L20,8V20A2,2 0 0,1 18,22H6C4.89,22 4,21.1 4,20V4C4,2.89 4.89,2 6,2M7,20H9V14H7V20M11,20H13V12H11V20M15,20H17V16H15V20Z" />
              </svg>
            )} 
            label="Reports" 
            itemKey="reports" 
          />
          
          <NavItem 
            to="notifications" 
            icon={(
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M21,19V20H3V19L5,17V11C5,7.9 7.03,5.17 10,4.29C10,4.19 10,4.1 10,4A2,2 0 0,1 12,2A2,2 0 0,1 14,4C14,4.1 14,4.19 14,4.29C16.97,5.17 19,7.9 19,11V17L21,19M14,21A2,2 0 0,1 12,23A2,2 0 0,1 10,21" />
              </svg>
            )} 
            label="Notifications" 
            itemKey="notifications" 
          />
          
          <NavItem 
            to="profile" 
            icon={(
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z" />
              </svg>
            )} 
            label="Profile" 
            itemKey="profile" 
          />
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M16,17V14H9V10H16V7L21,12L16,17M14,2A2,2 0 0,1 16,4V6H14V4H5V20H14V18H16V20A2,2 0 0,1 14,22H5A2,2 0 0,1 3,20V4A2,2 0 0,1 5,2H14Z" />
            </svg>
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className={`main-content ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <div className="content-header">
          <h1>{activeItem.charAt(0).toUpperCase() + activeItem.slice(1)}</h1>
          <div className="header-actions">
            <button className="notification-bell">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M21,19V20H3V19L5,17V11C5,7.9 7.03,5.17 10,4.29C10,4.19 10,4.1 10,4A2,2 0 0,1 12,2A2,2 0 0,1 14,4C14,4.1 14,4.19 14,4.29C16.97,5.17 19,7.9 19,11V17L21,19M14,21A2,2 0 0,1 12,23A2,2 0 0,1 10,21" />
              </svg>
              <span className="notification-badge">3</span>
            </button>
          </div>
        </div>

        <div className="content-area">
          <Routes>
            <Route path="/" element={
              <div className="dashboard-home">
                <div className="stats-cards">
                  <div className="stat-card">
                    <div className="stat-icon reminders">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12,22A2,2 0 0,1 10,20A2,2 0 0,1 12,18A2,2 0 0,1 14,20A2,2 0 0,1 12,22M13,2V3C13,7.03 15.16,10.5 18.5,11.5C18.76,11.57 19,11.71 19,12V13.5C19,13.77 18.77,14 18.5,14H18C17.71,14 17.5,13.79 17.5,13.5V12.5C15.34,12 13.85,9.73 13.19,7H15.5C15.77,7 16,6.77 16,6.5V5.5C16,5.23 15.77,5 15.5,5H13V4L11,4.5V5.5H8.5C8.23,5.5 8,5.73 8,6V7C8,7.27 8.23,7.5 8.5,7.5H10.81C10.15,9.73 8.66,12 6.5,12.5V13.5C6.5,13.79 6.29,14 6,14H5.5C5.23,14 5,13.77 5,13.5V12C5,11.71 5.24,11.57 5.5,11.5C8.84,10.5 11,7.03 11,3V2H13Z" />
                      </svg>
                    </div>
                    <div className="stat-info">
                      <h3>12</h3>
                      <p>Active Reminders</p>
                    </div>
                  </div>
                  
                  <div className="stat-card">
                    <div className="stat-icon completed">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z" />
                      </svg>
                    </div>
                    <div className="stat-info">
                      <h3>28</h3>
                      <p>Completed</p>
                    </div>
                  </div>
                  
                  <div className="stat-card">
                    <div className="stat-icon notifications">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M21,19V20H3V19L5,17V11C5,7.9 7.03,5.17 10,4.29C10,4.19 10,4.1 10,4A2,2 0 0,1 12,2A2,2 0 0,1 14,4C14,4.1 14,4.19 14,4.29C16.97,5.17 19,7.9 19,11V17L21,19M14,21A2,2 0 0,1 12,23A2,2 0 0,1 10,21" />
                      </svg>
                    </div>
                    <div className="stat-info">
                      <h3>5</h3>
                      <p>Notifications</p>
                    </div>
                  </div>
                </div>
                
                <div className="recent-activity">
                  <h2>Recent Activity</h2>
                  <div className="activity-list">
                    <div className="activity-item">
                      <div className="activity-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M13,9H18.5L13,3.5V9M6,2H14L20,8V20A2,2 0 0,1 18,22H6C4.89,22 4,21.1 4,20V4C4,2.89 4.89,2 6,2M7,20H9V14H7V20M11,20H13V12H11V20M15,20H17V16H15V20Z" />
                        </svg>
                      </div>
                      <div className="activity-details">
                        <p>Monthly report generated</p>
                        <span>2 hours ago</span>
                      </div>
                    </div>
                    
                    <div className="activity-item">
                      <div className="activity-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12,22A2,2 0 0,1 10,20A2,2 0 0,1 12,18A2,2 0 0,1 14,20A2,2 0 0,1 12,22M13,2V3C13,7.03 15.16,10.5 18.5,11.5C18.76,11.57 19,11.71 19,12V13.5C19,13.77 18.77,14 18.5,14H18C17.71,14 17.5,13.79 17.5,13.5V12.5C15.34,12 13.85,9.73 13.19,7H15.5C15.77,7 16,6.77 16,6.5V5.5C16,5.23 15.77,5 15.5,5H13V4L11,4.5V5.5H8.5C8.23,5.5 8,5.73 8,6V7C8,7.27 8.23,7.5 8.5,7.5H10.81C10.15,9.73 8.66,12 6.5,12.5V13.5C6.5,13.79 6.29,14 6,14H5.5C5.23,14 5,13.77 5,13.5V12C5,11.71 5.24,11.57 5.5,11.5C8.84,10.5 11,7.03 11,3V2H13Z" />
                        </svg>
                      </div>
                      <div className="activity-details">
                        <p>Meeting reminder set for tomorrow</p>
                        <span>5 hours ago</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            } />
            <Route path="reminders" element={<MyReminders />} />
            <Route path="reports" element={<Reports />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<Profile />} />
            <Route path="logout" element={<Logout />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;