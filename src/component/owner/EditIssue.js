import React, { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../common/Header';
import SideBar from '../common/SideBar';
import { AuthContext } from '../../context/AuthContext';
import { getProjectsByOwnerId } from '../../services/projectService';
import IssueService from '../../services/issueService';

export default function EditIssue() {
  const { issueId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const initialForm = {
    summary: '',
    type: '',
    projectId: '',
    priority: '',
    description: '',
    assigne: '',
    tags: '',
    sprint: '',
    storyPoint: '',
    status: '',
  };
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    if (!form.projectId || !form.summary.trim() || !form.priority || !form.status) {
      setSubmitError('Project, Summary, Priority, and Status are required.');
      return;
    }

    const toNullableInt = (value) => (value === '' ? null : Number(value));
    const payload = {
      id: Number(issueId),
      project: toNullableInt(form.projectId),
      summary: form.summary.trim(),
      description: form.description.trim() || null,
      priority: form.priority,
      status: form.status,
      type: form.type || null,
      assigne: toNullableInt(form.assigne),
      sprint: form.sprint.trim() || null,
      storyPoint: toNullableInt(form.storyPoint),
      tags: form.tags.trim() || null,
    };

    try {
      await IssueService.updateIssue(issueId, payload);
      setSubmitSuccess('Issue updated successfully. Redirecting...');
      setTimeout(() => navigate('/owner/dashboard'), 1200);
    } catch (error) {
      setSubmitError(error?.message || 'Failed to update issue.');
    }
  };

  const handleReset = () => {
    setSubmitError('');
    setSubmitSuccess('');
    // reset to current loaded values by refetch
    fetchIssue();
  };

  // fetch projects and issue
  useEffect(() => {
    const fetchProjects = async () => {
      if (!user) return;
      const ownerId = user.id || user.userId || user.user_id || user.ownerId || user.owner_id;
      if (!ownerId) return;
      try {
        const response = await getProjectsByOwnerId(ownerId);
        setProjects(response || []);
      } catch (error) {
        setProjects([]);
      }
    };

    fetchProjects();
  }, [user]);

  // separate function so reset can call it
  const fetchIssue = async () => {
    setLoading(true);
    try {
      const data = await IssueService.getIssueById(issueId);
      if (data) {
        setForm({
          summary: data.summary || '',
          type: data.type || '',
          projectId: data.project || data.projectId || '',
          priority: data.priority || '',
          description: data.description || '',
          assigne: data.assigne || '',
          tags: data.tags || '',
          sprint: data.sprint || '',
          storyPoint: data.storyPoint || '',
          status: data.status || '',
        });
      }
    } catch (error) {
      setSubmitError('Failed to load issue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [issueId]);

  return (
    <div>
      <Header />
      <SideBar />
      <div style={{ marginLeft: 280, marginTop: 64, padding: 24, background: 'var(--bg)', minHeight: '100vh' }}>
        <div style={{ background: 'var(--surface)', borderRadius: 8, padding: 32, boxShadow: '0 1px 4px #0003', maxWidth: 950, margin: '0 auto' }}>
          <h5 className="fw-bold mb-4" style={{ letterSpacing: 0.5 }}>Edit Issue</h5>
          {loading ? (
            <p>Loading issue...</p>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="row g-3 mb-2">
                {(submitError || submitSuccess) && (
                  <div className="col-12">
                    {submitError && <div className="alert alert-danger py-2 mb-0">{submitError}</div>}
                    {submitSuccess && <div className="alert alert-success py-2 mb-0">{submitSuccess}</div>}
                  </div>
                )}
                <div className="col-md-6">
                  <label className="form-label">Summary</label>
                  <input
                    className="form-control"
                    name="summary"
                    value={form.summary}
                    onChange={handleChange}
                    placeholder="Enter summary"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Type</label>
                  <select className="form-select" name="type" value={form.type} onChange={handleChange}>
                    <option value="" disabled>Select type</option>
                    <option value="BUG">BUG</option>
                    <option value="STORY">STORY</option>
                    <option value="TASK">TASK</option>
                    <option value="EPIC">EPIC</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Project</label>
                  <select
                    className="form-select"
                    name="projectId"
                    value={form.projectId}
                    onChange={handleChange}
                  >
                    <option value="">Select project</option>
                    {projects.map((proj) => {
                      const projId = proj.id || proj.projectId;
                      const projName = proj.projectName || proj.name || `Project ${projId}`;
                      return (
                        <option key={projId} value={projId}>
                          {projName}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Priority</label>
                  <select className="form-select" name="priority" value={form.priority} onChange={handleChange}>
                    <option value="" disabled>Select priority</option>
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="CRITICAL">CRITICAL</option>
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Enter description"
                    rows={2}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Assignee</label>
                  <input
                    className="form-control"
                    name="assigne"
                    value={form.assigne}
                    onChange={handleChange}
                    placeholder="Select assignee"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Tags</label>
                  <input
                    className="form-control"
                    name="tags"
                    value={form.tags}
                    onChange={handleChange}
                    placeholder="Enter tags"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Sprint</label>
                  <input
                    className="form-control"
                    name="sprint"
                    value={form.sprint}
                    onChange={handleChange}
                    placeholder="Enter sprint"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Story Point</label>
                  <input
                    className="form-control"
                    name="storyPoint"
                    value={form.storyPoint}
                    onChange={handleChange}
                    placeholder="Enter story points"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Status</label>
                  <select className="form-select" name="status" value={form.status} onChange={handleChange}>
                    <option value="" disabled>Select status</option>
                    <option value="TODO">TODO</option>
                    <option value="DEVELOPMENT">DEVELOPMENT</option>
                    <option value="TESTING">TESTING</option>
                    <option value="COMPLETED">COMPLETED</option>
                  </select>
                </div>
              </div>
              <div className="d-flex justify-content-center mt-4">
                <button type="submit" className="btn btn-warning me-2">UPDATE</button>
                <button type="button" className="btn btn-outline-warning" onClick={handleReset}>RESET</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
