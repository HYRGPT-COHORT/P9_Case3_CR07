import React, { useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../common/Header';
import SideBar from '../common/SideBar';
import StatusCard from "../common/IssueStatusCard";
import IssueCard from '../common/IssueCard';
import { AuthContext } from '../../context/AuthContext';
import { getProjectsByOwnerId } from '../../services/projectService';
import IssueService from '../../services/issueService';
 
const STATUS_META = [
  { value: 'TODO', label: 'TO DO', color: 'red' },
  { value: 'DEVELOPMENT', label: 'DEVELOPMENT', color: 'orange' },
  { value: 'TESTING', label: 'TESTING', color: 'blue' },
  { value: 'COMPLETED', label: 'COMPLETED', color: 'green' },
];
 
export default function ProjectDashboard() {
  const [projects, setProjects] = useState([]);//list of projects for the owner, fetched from API
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [issues, setIssues] = useState([]);
  const { user, refreshCounter } = useContext(AuthContext);
  const navigate = useNavigate();
 
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        if (!user) return;
        
        // Try different possible field names for user ID
        const userId = user.id || user.userId || user.user_id || user.ownerId || user.owner_id;
        
        console.log('ProjectDashboard - Full user object:', user);
        console.log('ProjectDashboard - Extracted userId:', userId);
        
        if (!userId) {
          console.error('User ID not found in user object. Available fields:', Object.keys(user));
          return;
        }
        
        const response = await getProjectsByOwnerId(userId);
        console.log('API Response - Raw:', response);
        console.log('API Response - Length:', response ? response.length : 0);
        console.log('API Response - Projects:', response);
        setProjects(response || []);
        
        // Set first project as selected by default
        if (response && response.length > 0) {
          console.log('Setting first project as selected:', response[0]);
          setSelectedProjectId(response[0].id || response[0].projectId || 0);
        }
      } catch (error) {
        console.error('Error fetching projects:', error);
        // If 404 error (no projects found), treat as empty array
        if (error?.response?.status === 404) {
          console.log('No projects found for this owner (404) - showing empty state');
          setProjects([]);
        } else {
          // For other errors, still set empty array to avoid crashes
          setProjects([]);
        }
      }
    };
 
    if (!user) {
      navigate('/login');
      return;
    }
 
    fetchProjects();
  }, [user, navigate, refreshTrigger, refreshCounter]);
  
  console.log('ProjectDashboard - projects:', projects);
  
  // Get the currently selected project
  const selectedProject = projects.find(p => (p.id || p.projectId) === selectedProjectId) || projects[0];

  useEffect(() => {
    const fetchIssues = async () => {
      if (!selectedProjectId) {
        setIssues([]);
        return;
      }

      try {
        const response = await IssueService.getIssuesByProjectId(selectedProjectId);
        setIssues(response || []);
      } catch (error) {
        if (error?.response?.status === 404) {
          setIssues([]);
        } else {
          setIssues([]);
        }
      }
    };

    fetchIssues();
  }, [selectedProjectId]);

  const statusCounts = useMemo(() => {
    return STATUS_META.map((status) =>
      issues.filter((issue) => String(issue.status || '').toUpperCase() === status.value).length
    );
  }, [issues]);

  const issueGroups = useMemo(() => {
    const groups = {};
    STATUS_META.forEach((status) => {
      groups[status.value] = [];
    });

    issues.forEach((issue) => {
      const status = String(issue.status || '').toUpperCase();
      if (!groups[status]) groups[status] = [];
      groups[status].push(issue);
    });

    return groups;
  }, [issues]);
  
  return (
    <div>
      <Header />
      <SideBar />
      <div style={{ marginLeft: 280, marginTop: 64, padding: 24, minHeight: '100vh', backgroundColor: 'var(--bg)' }}>
        {/* Title */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4 className="fw-bold mb-0" style={{ color: 'var(--text)', letterSpacing: '0.5px' }}>PROJECT DASHBOARD</h4>
          <button 
            className="btn btn-outline-primary btn-sm"
            onClick={() => {
              setSelectedProjectId(null);
              setRefreshTrigger(prev => prev + 1);
            }}
            title="Refresh projects list"
          >
            ↻ Refresh
          </button>
        </div>
        
        <div className="pd-content">
          {/* Map over projects fetched for the owner. If none, show a placeholder */}
          {projects.length === 0 ? (
            <div className="card p-4 mb-3" style={{ border: '1px solid var(--border)', background: 'var(--surface)', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }}>
              <div className="fw-semibold">No projects found</div>
              <div className="small text-muted">Create a project to get started.</div>
            </div>
          ) : selectedProject ? (
            <div>
              {/* Project Info Panel */}
              <div className="card p-4 mb-3" style={{ border: '1px solid var(--border)', background: 'var(--surface)', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }}>
                <div className="row g-3 mb-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label fw-semibold mb-2" style={{ fontSize: '0.9rem' }}>Project Name</label>
                    <select 
                      className="form-select" 
                      value={selectedProjectId || ''}
                      onChange={(e) => setSelectedProjectId(Number(e.target.value))}
                      style={{ backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)' }}
                    >
                      <option value="">Select a project...</option>
                      {projects.map((proj) => {
                        const projId = proj.id || proj.projectId;
                        const projName = proj.name || proj.projectName || `Project ${projId}`;
                        return (
                          <option key={projId} value={projId}>
                            {projName}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label fw-semibold mb-2" style={{ fontSize: '0.9rem' }}>
                      Project Owner Name:
                    </label>
                    <div className="fw-bold" style={{ fontSize: '1.1rem', color: 'var(--text)', marginTop: '8px' }}>
                      {selectedProject.ownerId || selectedProject.owner_id || selectedProject.projectOwner || (user && (user.id || user.userId || user.user_id)) || 'N/A'}
                    </div>
                  </div>
                </div>

                <div className="mb-3" style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                  <span className="fw-semibold">Start Date:</span> {selectedProject.startDate || selectedProject.projectStartDate || selectedProject.start_date || selectedProject.start || 'N/A'}
                  <span className="mx-2">|</span>
                  <span className="fw-semibold">End Date:</span> {selectedProject.endDate || selectedProject.projectEndDate || selectedProject.end_date || selectedProject.end || 'N/A'}
                </div>

                {/* Filters Row */}
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label fw-semibold mb-2" style={{ fontSize: '0.9rem' }}>Filter by Assignee</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Search assignee..."
                      style={{ backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)' }}
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label fw-semibold mb-2" style={{ fontSize: '0.9rem' }}>Filter by Priority</label>
                    <select className="form-select" style={{ backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                      <option>All</option>
                      <option>High</option>
                      <option>Medium</option>
                      <option>Low</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Status Cards Row for this project */}
              {issues.length === 0 ? (
                <div className="card p-4 mb-4 text-center" style={{ border: '1px solid var(--border)', background: 'var(--surface)', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }}>
                  <div className="fw-semibold" style={{ fontSize: '1rem', color: 'var(--muted)' }}>No issues created</div>
                  <div className="small text-muted mt-1">Create your first issue to get started.</div>
                </div>
              ) : (
                <>
                  <div className="row g-3 mb-4">
                    {STATUS_META.map((status, idx) => (
                      <div className="col-12 col-md-6 col-xl-3" key={status.value + selectedProjectId}>
                        <StatusCard status={status.label} count={statusCounts[idx]} color={status.color} />
                      </div>
                    ))}
                  </div>

                  <div className="row g-3">
                    {STATUS_META.map((status) => (
                      <div className="col-12 col-lg-6 col-xl-3" key={`col-${status.value}`}>
                        {(issueGroups[status.value] || []).map((issue) => (
                          <IssueCard
                            key={issue.id}
                            id={`#${issue.id}`}
                            issueId={issue.id}
                            to={'/owner/editIssue/:id'}
                            title={issue.summary}
                            description={issue.description || ''}
                            assignee={{
                              name: issue.assigne ? `User ${issue.assigne}` : 'Unassigned',
                              avatar: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#E5E7EB"/><circle cx="32" cy="26" r="12" fill="#9CA3AF"/><path d="M12 58c5-14 14-20 20-20s15 6 20 20" fill="#9CA3AF"/></svg>'),
                            }}
                            priority={String(issue.priority || 'LOW')}
                            date={issue.createdOn || ''}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}