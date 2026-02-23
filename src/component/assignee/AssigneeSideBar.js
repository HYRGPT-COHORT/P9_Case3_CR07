import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from '../../context/AuthContext';
import IssueService from '../../services/issueService';

 
const avatarDataUri =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    <defs>
      <linearGradient id="g" x1="0" x2="1">
        <stop stop-color="#2DD4BF"/>
        <stop offset="1" stop-color="#0EA5E9"/>
      </linearGradient>
    </defs>
    <circle cx="48" cy="48" r="48" fill="url(#g)"/>
    <circle cx="48" cy="38" r="16" fill="#0B1220" opacity="0.9"/>
    <path d="M20 86c6-18 18-26 28-26s22 8 28 26" fill="#0B1220" opacity="0.9"/>
  </svg>
`);
 
export default function SideBar() {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [issuesAssigned, setIssuesAssigned] = useState(0);
   
    useEffect(() => {
        if (!user) {
            navigate('/login');
        }
    }, [user, navigate]);

    useEffect(() => {
        const fetchAssignedIssues = async () => {
            if (!user) return;

            const userId = user.id || user.userId || user.user_id || user.assigneeId || user.assignee_id;
            if (!userId) return;

            try {
                const issues = await IssueService.getIssuesByAssigneeId(userId);
                setIssuesAssigned((issues && issues.length) || 0);
            } catch (error) {
                console.error('Error loading assigned issues for sidebar:', error);
            }
        };

        fetchAssignedIssues();
    }, [user]);

    if (!user) return null;
   
    const handleLogout = () => {
        logout();
    }
 
 
  const linkClass = ({ isActive }) =>
    `sb-link d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-decoration-none ${
      isActive ? "active" : ""
    }`;
 
  return (
    <aside className="sb d-flex flex-column vh-100 p-3">
      {/* Profile */}
      <div className="text-center pt-2">
        <img
          src={avatarDataUri}
          alt="Profile"
          className="rounded-circle sb-avatar mb-2"
        />
        <div className="fw-semibold text-light">{user.name}</div>
        <div className="small sb-accent">{user.email}</div>
      </div>
 
      {/* Stats */}
      <div className="row text-center mt-3 g-0">
        <div className="col-12">
          <div className="display-6 fw-bold text-light lh-1">
            {issuesAssigned}
          </div>
          <div className="small sb-muted">Issues<br />Assigned</div>
        </div>
      </div>
 
      {/* Logout - positioned slightly above bottom */}
      <div style={{ position: 'absolute', left: 16, right: 16, bottom: 24 }}>
        <button
          type="button"
          className="btn btn-outline-warning w-100 sb-logout"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </aside>
  );
}
 