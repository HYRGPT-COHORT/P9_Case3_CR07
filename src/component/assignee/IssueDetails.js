import React, { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import AssigneeSideBar from './AssigneeSideBar';
import { AuthContext } from '../../context/AuthContext';
import IssueService from '../../services/issueService';

export default function IssueDetails() {
    const { issueId } = useParams();
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [issue, setIssue] = useState(null);
    const [statusValue, setStatusValue] = useState('');
    const [originalStatus, setOriginalStatus] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    const normalizeStatus = (value) => {
        const raw = String(value || '').trim().toUpperCase();
        if (raw === 'IN_PROGRESS' || raw === 'INPROGRESS') return 'DEVELOPMENT';
        if (raw === 'DONE') return 'COMPLETED';
        return raw;
    };

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        const fetchIssue = async () => {
            try {
                const data = await IssueService.getIssueById(issueId);
                setIssue(data);
                const normalized = normalizeStatus(data.status || '');
                setStatusValue(normalized);
                setOriginalStatus(normalized);
                setLoading(false);
            } catch (error) {
                setLoading(false);
                setMessage('Failed to load issue');
                setMessageType('danger');
            }
        };

        fetchIssue();
    }, [issueId, user, navigate]);

    const handleStatusChange = (e) => {
        setStatusValue(normalizeStatus(e.target.value));
    };

    const handleSaveUpdates = async () => {
        // Only block if status is unchanged (case-insensitive, trimmed)
        if (normalizeStatus(statusValue) === normalizeStatus(originalStatus)) {
            setMessage('No changes to save');
            setMessageType('warning');
            return;
        }

        setSaving(true);
        try {
            const payload = {
                id: issue.id,
                summary: issue.summary,
                description: issue.description,
                status: normalizeStatus(statusValue),
                priority: issue.priority,
                type: issue.type,
                assigne: issue.assigne,
                createdBy: issue.createdBy,
                sprint: issue.sprint,
                storyPoint: issue.storyPoint,
                tags: issue.tags,
                project: issue.project,
            };
            const updated = await IssueService.updateIssue(issueId, payload);
            setIssue(updated);
            setOriginalStatus(statusValue);
            setMessage('Issue updated successfully!');
            setMessageType('success');
            setTimeout(() => {
                navigate('/assignee/dashboard');
            }, 1500);
        } catch (error) {
            setMessage(error.message || 'Failed to update issue');
            setMessageType('danger');
        } finally {
            setSaving(false);
        }
    };

    const containerStyle = {
        display: 'flex',
        height: '100vh',
        backgroundColor: 'var(--bg)',
    };

    const contentStyle = {
        position: 'absolute',
        left: '250px',
        top: '0',
        right: '0',
        bottom: '0',
        overflowY: 'auto',
    };

    const headerStyle = {
        backgroundColor: 'var(--header-bg)',
        padding: '20px 30px',
        borderBottom: '3px solid var(--header-border)',
    };

    const headerTitleStyle = {
        fontSize: '24px',
        fontWeight: '600',
        color: 'var(--text)',
        margin: 0,
    };

    const mainContentStyle = {
        backgroundColor: 'var(--surface)',
        margin: '20px 30px',
        borderRadius: '8px',
        padding: '30px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    };

    const issueTitleStyle = {
        fontSize: '28px',
        fontWeight: '700',
        marginBottom: '20px',
        color: 'var(--text)',
    };

    const sectionStyle = {
        marginBottom: '25px',
    };

    const sectionTitleStyle = {
        fontSize: '14px',
        fontWeight: '600',
        color: 'var(--muted)',
        marginBottom: '12px',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
    };

    const descriptionStyle = {
        fontSize: '14px',
        color: 'var(--muted)',
        lineHeight: '1.6',
        backgroundColor: 'var(--surface-2)',
        padding: '15px',
        borderRadius: '4px',
    };

    const detailsGridStyle = {
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '20px',
        backgroundColor: 'var(--surface-2)',
        padding: '15px',
        borderRadius: '4px',
    };

    const detailItemStyle = {
        display: 'flex',
        flexDirection: 'column',
    };

    const detailLabelStyle = {
        fontSize: '12px',
        fontWeight: '600',
        color: 'var(--muted)',
        marginBottom: '6px',
        textTransform: 'uppercase',
    };

    const detailValueStyle = {
        fontSize: '15px',
        color: 'var(--text)',
        fontWeight: '500',
    };

    const statusSelectStyle = {
        padding: '10px 12px',
        borderRadius: '4px',
        border: '1px solid var(--border)',
        fontSize: '14px',
        fontFamily: 'Inter, sans-serif',
        backgroundColor: 'var(--surface-2)',
        cursor: 'pointer',
    };

    // Allow save attempts even if status matches; handler will show a warning if no change.
    const canSave = !saving;
    const saveButtonStyle = {
        backgroundColor: 'var(--accent)',
        color: '#051018',
        border: 'none',
        padding: '12px 30px',
        borderRadius: '4px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: canSave ? 'pointer' : 'not-allowed',
        opacity: canSave ? 1 : 0.5,
        transition: 'all 0.3s',
        marginTop: '20px',
    };

    const tagStyle = {
        display: 'inline-block',
        backgroundColor: 'var(--accent-2)',
        color: '#051018',
        padding: '4px 10px',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: '500',
        marginRight: '8px',
    };

    const messageStyle = {
        padding: '12px 15px',
        borderRadius: '4px',
        marginBottom: '20px',
        fontSize: '14px',
    };

    const messageSuccessStyle = {
        ...messageStyle,
        backgroundColor: '#d4edda',
        color: '#155724',
        border: '1px solid #c3e6cb',
    };

    const messageDangerStyle = {
        ...messageStyle,
        backgroundColor: '#f8d7da',
        color: '#721c24',
        border: '1px solid #f5c6cb',
    };

    const messageWarningStyle = {
        ...messageStyle,
        backgroundColor: '#fff3cd',
        color: '#856404',
        border: '1px solid #ffeaa7',
    };

    if (loading) {
        return (
            <div style={containerStyle}>
                <AssigneeSideBar />
                <div style={contentStyle}>
                    <div style={headerStyle}>
                        <h1 style={headerTitleStyle}>Issue Details</h1>
                    </div>
                    <div style={{ padding: '12px 0 8px 0', background: 'transparent' }}>
                        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 12px' }}>
                            <div style={{ fontSize: 14 }}>
                                <Link to="/assignee/dashboard" style={{ color: '#007bff', textDecoration: 'none' }}>Dashboard</Link>
                                <span style={{ margin: '0 8px', color: '#666' }}>/</span>
                                <span style={{ color: '#333' }}>Issue Details</span>
                            </div>
                        </div>
                    </div>
                    <div style={mainContentStyle}>
                        <p>Loading issue details...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!issue) {
        return (
            <div style={containerStyle}>
                <AssigneeSideBar />
                <div style={contentStyle}>
                    <div style={headerStyle}>
                        <h1 style={headerTitleStyle}>Issue Details</h1>
                    </div>
                    <div style={{ padding: '12px 0 8px 0', background: 'transparent' }}>
                        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 12px' }}>
                            <div style={{ fontSize: 14 }}>
                                <Link to="/assignee/dashboard" style={{ color: '#007bff', textDecoration: 'none' }}>Dashboard</Link>
                                <span style={{ margin: '0 8px', color: '#666' }}>/</span>
                                <span style={{ color: '#333' }}>Issue Details</span>
                            </div>
                        </div>
                    </div>
                    <div style={mainContentStyle}>
                        <p>Issue not found.</p>
                    </div>
                </div>
            </div>
        );
    }

    const getMessageStyle = () => {
        if (messageType === 'success') return messageSuccessStyle;
        if (messageType === 'danger') return messageDangerStyle;
        if (messageType === 'warning') return messageWarningStyle;
        return messageStyle;
    };

    return (
        <div style={containerStyle}>
            <AssigneeSideBar />
            <div style={contentStyle}>
                <div style={headerStyle}>
                    <h1 style={headerTitleStyle}>Issue Details</h1>
                </div>
                <div style={{ padding: '12px 0 8px 0', background: 'transparent' }}>
                    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 12px' }}>
                        <div style={{ fontSize: 14 }}>
                            <Link to="/assignee/dashboard" style={{ color: '#007bff', textDecoration: 'none' }}>Dashboard</Link>
                            <span style={{ margin: '0 8px', color: '#666' }}>/</span>
                            <span style={{ color: '#333' }}>Issue Details</span>
                        </div>
                    </div>
                </div>

                <div style={mainContentStyle}>
                    {message && (
                        <div style={getMessageStyle()}>
                            {message}
                        </div>
                    )}

                    {/* Issue Title */}
                    <h2 style={issueTitleStyle}>{issue.summary}</h2>

                    {/* Description */}
                    <div style={sectionStyle}>
                        <div style={sectionTitleStyle}>Description</div>
                        <div style={descriptionStyle}>
                            {issue.description || 'No description provided'}
                        </div>
                    </div>

                    {/* Status and Type Row */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '25px' }}>
                        <div>
                            <div style={sectionTitleStyle}>Status</div>
                            <select
                                value={statusValue}
                                onChange={handleStatusChange}
                                style={statusSelectStyle}
                            >
                                <option value="TODO">TO DO</option>
                                <option value="DEVELOPMENT">DEVELOPMENT</option>
                                <option value="TESTING">TESTING</option>
                                <option value="COMPLETED">COMPLETED</option>
                            </select>
                        </div>
                        <div>
                            <div style={sectionTitleStyle}>Type</div>
                            <div style={detailValueStyle}>{issue.type || 'N/A'}</div>
                        </div>
                    </div>

                    {/* Details Grid */}
                    <div style={sectionStyle}>
                        <div style={sectionTitleStyle}>Details</div>
                        <div style={detailsGridStyle}>
                            <div style={detailItemStyle}>
                                <div style={detailLabelStyle}>Type</div>
                                <div style={detailValueStyle}>{issue.type || 'N/A'}</div>
                            </div>
                            <div style={detailItemStyle}>
                                <div style={detailLabelStyle}>Priority</div>
                                <div style={detailValueStyle}>{issue.priority || 'N/A'}</div>
                            </div>
                            <div style={detailItemStyle}>
                                <div style={detailLabelStyle}>Tags</div>
                                <div style={detailValueStyle}>
                                    {issue.tags ? (
                                        issue.tags.split(',').map((tag, idx) => (
                                            <span key={idx} style={tagStyle}>
                                                {tag.trim()}
                                            </span>
                                        ))
                                    ) : (
                                        'No tags'
                                    )}
                                </div>
                            </div>
                            <div style={detailItemStyle}>
                                <div style={detailLabelStyle}>Story Points</div>
                                <div style={detailValueStyle}>{issue.storyPoint || 'N/A'}</div>
                            </div>
                            {issue.sprint && (
                                <div style={detailItemStyle}>
                                    <div style={detailLabelStyle}>Sprint</div>
                                    <div style={detailValueStyle}>{issue.sprint}</div>
                                </div>
                            )}
                            <div style={detailItemStyle}>
                                <div style={detailLabelStyle}>Created On</div>
                                <div style={detailValueStyle}>
                                    {issue.createdOn ? new Date(issue.createdOn).toLocaleDateString() : 'N/A'}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Save Updates Button */}
                    <button
                        onClick={handleSaveUpdates}
                        disabled={!canSave}
                        style={saveButtonStyle}
                        onMouseEnter={(e) => {
                            if (canSave) {
                                e.target.style.backgroundColor = 'var(--accent-2)';
                            }
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.backgroundColor = 'var(--accent)';
                        }}
                    >
                        {saving ? 'Saving...' : 'Save Updates'}
                    </button>
                </div>
            </div>
        </div>
    );
}
