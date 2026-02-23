import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SideBar from '../common/SideBar';
import { createProject } from '../../services/projectService';
import Header from '../common/Header';
import { AuthContext } from '../../context/AuthContext';

function CreateProjectForm() {
  const navigate = useNavigate();
  const { user, triggerRefresh } = useContext(AuthContext);
  
  const [form, setForm] = useState({
    name: '',
    owner: '',
    startDate: '',
    endDate: '',
  });

  // Auto-fill owner field with logged-in user's ID
  useEffect(() => {
    if (user) {
      const userId = user.id || user.userId || user.user_id || user.ownerId || user.owner_id;
      console.log('CreateProjectForm - Full user object:', user);
      console.log('CreateProjectForm - Extracted userId for owner field:', userId);
      setForm((prev) => ({ ...prev, owner: userId ? String(userId) : '' }));
    }
  }, [user]);
  
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
  };

  const handleReset = () => {
    setForm({ name: '', owner: '', startDate: '', endDate: '' });
  };

  const handleCreate = (e) => {
    e.preventDefault();
    // Clear messages
    setSuccessMessage('');
    setErrorMessage('');
    // basic validation
    if (!form.name.trim()) return setErrorMessage('Please enter project name');
    if (!form.owner.trim()) return setErrorMessage('Please enter project owner');
    if (!form.startDate) return setErrorMessage('Please enter project start date');
    if (!form.endDate) return setErrorMessage('Please enter project end date');

    if (new Date(form.endDate) < new Date(form.startDate)) {
      return setErrorMessage('End date must be same or after start date');
    }

    // submit to backend
    (async () => {
      try {
        setSubmitting(true);
        // Map frontend form fields to backend ProjectCreateDTO expected fields
        // send both variants of date field names to be tolerant of backend DTO
        const payload = {
          projectName: form.name,
          projectOwner: form.owner,
          projectStartDate: form.startDate,
          projectEndDate: form.endDate,
          // additional fallbacks: send simple names and ISO timestamps
          startDate: form.startDate,
          endDate: form.endDate,
          projectStartDateISO: form.startDate ? new Date(form.startDate).toISOString() : null,
          projectEndDateISO: form.endDate ? new Date(form.endDate).toISOString() : null,
        };

        // if owner is numeric id, convert
        if (/^\d+$/.test(String(payload.projectOwner))) {
          payload.projectOwner = Number(payload.projectOwner);
        }
        console.log('Create project payload', payload);
        const res = await createProject(payload);
        console.log('Create project response', res);
        // Trigger refresh to update counts in sidebar and dashboard
        triggerRefresh && triggerRefresh();
        setSuccessMessage('Project created successfully');
        setTimeout(() => {
          navigate('/owner/projectDashboard', { state: { refresh: true } });
        }, 1500);
      } catch (err) {
        console.error('Create project failed', err);
        // try to show server response body if available
        let msg = err?.message || String(err);
        try {
          // sometimes message contains JSON
          const parsed = JSON.parse(msg);
          msg = parsed.message || parsed.error || JSON.stringify(parsed);
        } catch (e) {
          // ignore
        }
        setErrorMessage('Failed to create project: ' + msg);
      }
      finally {
        setSubmitting(false);
      }
    })();
  };

  const contentStyle = {
    position: 'absolute',
    left: 280,
    top: 64,
    right: 0,
    bottom: 0,
    overflow: 'auto',
    padding: 24,
  };

  const messageStyle = {
    padding: '12px 15px',
    borderRadius: '4px',
    marginBottom: '20px',
    fontSize: '14px',
  };

  const successStyle = {
    ...messageStyle,
    backgroundColor: '#d4edda',
    color: '#155724',
    border: '1px solid #c3e6cb',
  };

  const errorStyle = {
    ...messageStyle,
    backgroundColor: '#f8d7da',
    color: '#721c24',
    border: '1px solid #f5c6cb',
  };

  return (
    <div>
      <Header />
      <SideBar />

      <main style={contentStyle}>
        <div className="container-fluid">
          <div className="pd-main flex-grow-1 pd-content">
            <h3 className="mb-4">Create Project</h3>

            {successMessage && (
              <div style={successStyle}>
                {successMessage}
              </div>
            )}

            {errorMessage && (
              <div style={errorStyle}>
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleCreate}>
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="form-label">Project Name</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    className="form-control"
                    placeholder="Enter project name"
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Project Owner</label>
                  <input
                    name="owner"
                    value={form.owner}
                    className="form-control"
                    readOnly
                    style={{ backgroundColor: 'var(--surface-2)' }}
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Project Start Date</label>
                  <input
                    name="startDate"
                    value={form.startDate}
                    onChange={handleChange}
                    type="date"
                    className="form-control"
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label">Project End Date</label>
                  <input
                    name="endDate"
                    value={form.endDate}
                    onChange={handleChange}
                    type="date"
                    className="form-control"
                  />
                </div>

                <div className="col-12 d-flex justify-content-center mt-4">
                  <button type="submit" className="btn btn-warning me-2" disabled={submitting}>
                    {submitting ? 'CREATING...' : 'CREATE'}
                  </button>
                  <button type="button" className="btn btn-outline-warning" onClick={handleReset}>RESET</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

export default CreateProjectForm;
