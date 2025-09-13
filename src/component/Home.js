import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

const Home = () => {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activePill, setActivePill] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    const pillTimer = setInterval(() => {
      setActivePill((prev) => (prev + 1) % 3);
    }, 2000);

    return () => {
      clearInterval(timer);
      clearInterval(pillTimer);
    };
  }, []);

  const formattedTime = currentTime.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });

  const formattedDate = currentTime.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="home-container">
      <div className="background-elements">
        <div className="floating-pill pill-1"></div>
        <div className="floating-pill pill-2"></div>
        <div className="floating-pill pill-3"></div>
        <div className="floating-pill pill-4"></div>
        <div className="pulse-ring"></div>
      </div>
      
      <div className="home-content">
        <div className="time-display">
          <div className="current-time">{formattedTime}</div>
          <div className="current-date">{formattedDate}</div>
        </div>
        
        <h1 className="home-title">
          <span className="title-icon">💊</span>
          MedRemind
        </h1>
        <p className="home-subtitle">
          Never miss a dose again. Your health companion for timely medication reminders.
        </p>
        
        <div className="feature-showcase">
          <div className={`feature-card ${activePill === 0 ? 'active' : ''}`}>
            <div className="feature-icon">⏰</div>
            <h3>Smart Alarms</h3>
            <p>Custom reminders that adapt to your schedule</p>
          </div>
          <div className={`feature-card ${activePill === 1 ? 'active' : ''}`}>
            <div className="feature-icon">📊</div>
            <h3>Progress Tracking</h3>
            <p>Monitor your medication adherence over time</p>
          </div>
          <div className={`feature-card ${activePill === 2 ? 'active' : ''}`}>
            <div className="feature-icon">🔔</div>
            <h3>Multi-device Sync</h3>
            <p>Get reminders on all your devices</p>
          </div>
        </div>
        
        <div className="button-group">
          <button
            className="home-btn login-btn"
            onClick={() => navigate("/login")}
          >
            Login
          </button>
          <button
            className="home-btn register-btn"
            onClick={() => navigate("/register")}
          >
            Get Started
          </button>
        </div>
        
        <div className="testimonial">
          <p>"MedRemind has been a lifesaver! I haven't missed a single dose since I started using it."</p>
          <div className="user">- Sarah, diabetes patient</div>
        </div>
      </div>
    </div>
  );
};

export default Home;