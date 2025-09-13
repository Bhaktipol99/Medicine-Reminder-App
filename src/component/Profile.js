import React from "react";
import "./Profile.css";

const Profile = () => {
  return (
    <div className="profile-container">
      <div className="profile-card">
        <div className="profile-header">
       <img 
  src="https://cdn-icons-png.flaticon.com/512/2922/2922561.png" 
  alt="Cartoon Profile" 
  className="profile-avatar" 
/>

          <h2 className="profile-name">Bhakti Pol</h2>
          <p className="profile-email">bhakti@example.com</p>
        </div>

        <div className="profile-body">
          <h3 className="section-title">Personal Information</h3>
          <div className="info-grid">
            <div className="info-item">
              <span className="label">Full Name:</span>
              <span className="value">Bhakti Pol</span>
            </div>
            <div className="info-item">
              <span className="label">Email:</span>
              <span className="value">bhakti@example.com</span>
            </div>
            <div className="info-item">
              <span className="label">Phone:</span>
              <span className="value">+91 9876543210</span>
            </div>
            <div className="info-item">
              <span className="label">Joined:</span>
              <span className="value">August 2025</span>
            </div>
          </div>

          <button className="edit-btn">Edit Profile</button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
