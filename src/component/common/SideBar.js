import React, { useContext, useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from '../../context/AuthContext';
import { getProjectsByOwnerId } from '../../services/projectService';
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
    const { user, logout, refreshCounter } = useContext(AuthContext);
    const navigate = useNavigate();
    const [projectsCreated, setProjectsCreated] = useState(0);
    const [issuesCreated, setIssuesCreated] = useState(0);
    const [issuesAssigned, setIssuesAssigned] = useState(0);
   
    // Check if user is an assignee (role-based conditional rendering)
    const isAssignee = user?.role?.toLowerCase() === 'assignee';
   
    useEffect(() => {
        if (!user) {
            navigate('/login');
        }
    }, [user, navigate]);
   
    const handleLogout = () => {
      logout();
    }
 
    // safe fallbacks to avoid reading properties of null during initial load/refresh
    const displayName = user?.name || 'Guest';
    const displayEmail = user?.email || '';
 
    // fetch dynamic counts based on role
    useEffect(() => {
      let cancelled = false;
      const loadCounts = async () => {
        if (!user) {
          console.log('No user in context yet');
          return;
        }
        
        // Extract user ID from various possible field names
        const userId = user.id || user.userId || user.user_id || user.ownerId || user.owner_id;
        console.log('User ID extracted:', userId, 'User object:', user);
        
        if (!userId) {
          console.warn('Could not extract user ID from user object');
          return;
        }
       
        if (isAssignee) {
          // For assignee: fetch issues assigned to them
          try {
            console.log('Fetching assigned issues for user:', userId);
            const assignedIssues = await IssueService.getIssuesByAssigneeId(userId);
            console.log('Assigned issues response:', assignedIssues);
            if (!cancelled) setIssuesAssigned((assignedIssues && assignedIssues.length) || 0);
          } catch (err) {
            console.error('Error loading assigned issues for sidebar:', err);
          }
        } else {
          // For owner: fetch projects and issues created
          try {
            console.log('Fetching projects for owner:', userId);
            const projs = await getProjectsByOwnerId(userId);
            console.log('Projects response:', projs);
            if (!cancelled) setProjectsCreated((projs && projs.length) || 0);
          } catch (err) {
            console.error('Error loading projects for sidebar:', err);
          }
 
          try {
            console.log('Fetching issues for owner:', userId);
            const issues = await IssueService.getIssuesByOwnerId(userId);
            console.log('Issues response:', issues);
            if (!cancelled) setIssuesCreated((issues && issues.length) || 0);
          } catch (err) {
            console.error('Error loading issues created for sidebar:', err);
          }
        }
      };
      loadCounts();
      return () => { cancelled = true; };
    }, [user, isAssignee, refreshCounter]);
 
 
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
        <div className="fw-semibold text-light">{displayName}</div>
        <div className="small sb-accent">{displayEmail}</div>
      </div>
 
      {/* Stats - Conditional based on role */}
      {isAssignee ? (
        /* Assignee Stats */
        <div className="row text-center mt-3 g-0">
          <div className="col-12">
            <div className="display-6 fw-bold text-light lh-1">
              {issuesAssigned}
            </div>
            <div className="small sb-muted">Issues<br />Assigned</div>
          </div>
        </div>
      ) : (
        /* Owner Stats */
        <div className="row text-center mt-3 g-0">
          <div className="col-6 pe-2 border-end sb-divider">
            <div className="display-6 fw-bold text-light lh-1">
              {projectsCreated}
            </div>
            <div className="small sb-muted">Projects<br />Created</div>
          </div>
          <div className="col-6 ps-2">
            <div className="display-6 fw-bold text-light lh-1">
              {issuesCreated}
            </div>
            <div className="small sb-muted">Issues<br />Created</div>
          </div>
        </div>
      )}
 
      {/* Nav - Conditional based on role */}
      <nav className="mt-4 d-grid gap-2">
        {isAssignee ? (
          /* Assignee Navigation */
          <>
            <NavLink to="/Assignee/AssigneeDashboard" className={linkClass}>
              <span className="sb-ico">🏠</span>
              <span>My Tasks</span>
            </NavLink>
          </>
        ) : (
          /* Owner Navigation */
          <>
            <NavLink to="/Owner/ProjectDashboard" className={linkClass}>
              <span className="sb-ico">🏠</span>
              <span>Project Dashboard</span>
            </NavLink>
 
            <NavLink to="/Owner/CreateProject" className={linkClass}>
              <span className="sb-ico">➕</span>
              <span>Create Project</span>
            </NavLink>
 
            <NavLink to="/Owner/CreateIssue" className={linkClass}>
              <span className="sb-ico">🧾</span>
              <span>Create Issue</span>
            </NavLink>
          </>
        )}
      </nav>
 
      {/* Logout */}
      <div className="mt-auto pt-4">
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