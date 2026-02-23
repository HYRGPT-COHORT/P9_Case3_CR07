import React, { useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AssigneeSideBar from './AssigneeSideBar';
import Header from '../common/Header';
import IssueStatusCard from '../common/IssueStatusCard';
import IssueCard from '../common/IssueCard';
import { AuthContext } from '../../context/AuthContext';
import IssueService from '../../services/issueService';

const STATUS_ORDER = ['TODO', 'DEVELOPMENT', 'TESTING', 'COMPLETED'];

const STATUS_META = [
    { value: 'TODO', label: 'TO DO', color: 'red' },
    { value: 'DEVELOPMENT', label: 'DEVELOPMENT', color: 'orange' },
    { value: 'TESTING', label: 'TESTING', color: 'blue' },
    { value: 'COMPLETED', label: 'COMPLETED', color: 'green' },
];

export default function AssignedDashboard() {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [issues, setIssues] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('All');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        const fetchIssues = async () => {
            const assigneeId = user.id || user.userId || user.user_id || user.assigneeId || user.assignee_id;
            if (!assigneeId) {
                setIsLoading(false);
                return;
            }

            try {
                const response = await IssueService.getIssuesByAssigneeId(assigneeId);
                setIssues(response || []);
            } catch (error) {
                if (error?.response?.status === 404) {
                    setIssues([]);
                } else {
                    setIssues([]);
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchIssues();
    }, [user, navigate]);

    const filteredIssues = useMemo(() => {
        const q = searchQuery.trim();
        let regex = null;
        if (q) {
            try {
                regex = new RegExp(q, 'i');
            } catch (error) {
                regex = null;
            }
        }

        return issues.filter((issue) => {
            const summary = issue.summary || '';
            const description = issue.description || '';
            const matchesSearch = !q
                ? true
                : regex
                    ? regex.test(summary) || regex.test(description)
                    : summary.toLowerCase().includes(q.toLowerCase()) ||
                        description.toLowerCase().includes(q.toLowerCase());

            const matchesPriority = priorityFilter === 'All'
                ? true
                : String(issue.priority || '').toUpperCase() === String(priorityFilter).toUpperCase();

            return matchesSearch && matchesPriority;
        });
    }, [issues, searchQuery, priorityFilter]);

    const statusCounts = useMemo(() => {
        return STATUS_META.map((status) =>
            filteredIssues.filter((issue) => String(issue.status || '').toUpperCase() === status.value).length
        );
    }, [filteredIssues]);

    const issueGroups = useMemo(() => {
        const groups = {};
        STATUS_ORDER.forEach((status) => {
            groups[status] = [];
        });

        filteredIssues.forEach((issue) => {
            const status = String(issue.status || '').toUpperCase();
            if (!groups[status]) groups[status] = [];
            groups[status].push(issue);
        });

        return groups;
    }, [filteredIssues]);

    const contentStyle = {
        position: 'absolute',
        left: '250px',
        top: '80px',
        right: '0',
        bottom: '0',
        padding: '20px 30px',
        overflowY: 'auto',
        backgroundColor: 'var(--bg)',
    };

    const statusColumnsStyle = {
        display: 'flex',
        gap: '5px',
        height: 'calc(100vh - 180px)',
        padding: '10px 0',
    };

    const columnStyle = {
        flex: 1,
        backgroundColor: 'transparent',
        borderRadius: '8px',
        padding: '15px',
        boxShadow: 'none',
        overflowY: 'auto',
        minWidth: '280px',
    };

    const filterRowStyle = {
        display: 'flex',
        gap: '15px',
        marginBottom: '20px',
        alignItems: 'center',
        flexWrap: 'wrap',
    };

    const filterSelectStyle = {
        padding: '8px 12px',
        borderRadius: '4px',
        border: '1px solid var(--border)',
        fontSize: '14px',
        fontFamily: 'Inter, sans-serif',
        backgroundColor: 'var(--surface-2)',
        color: 'var(--text)',
        cursor: 'pointer',
    };

    return (
        <div style={{ display: 'flex', height: '100vh', backgroundColor: 'var(--bg)' }}>
            <AssigneeSideBar />
            <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />

            <div style={contentStyle}>
                {isLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                        <p>Loading issues...</p>
                    </div>
                ) : issues.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                        <p style={{ color: 'var(--muted)', fontSize: '16px' }}>
                            No issues assigned to you yet.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Filters */}
                        <div style={filterRowStyle}>
                            <select
                                value={priorityFilter}
                                onChange={(e) => setPriorityFilter(e.target.value)}
                                style={filterSelectStyle}
                            >
                                <option value="All">All Priorities</option>
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                                <option value="CRITICAL">Critical</option>
                            </select>
                        </div>

                        {/* Status Columns */}
                        <div style={statusColumnsStyle}>
                            {STATUS_META.map((status, index) => (
                                <div key={status.value} style={columnStyle}>
                                    <div style={{ marginBottom: '15px' }}>
                                        <IssueStatusCard
                                            status={status.label}
                                            count={statusCounts[index]}
                                            color={status.color}
                                        />
                                    </div>
                                    <div>
                                        {issueGroups[status.value]?.map((issue) => (
                                            <IssueCard
                                                key={issue.id}
                                                id={issue.id}
                                                title={issue.summary}
                                                description={issue.description}
                                                assignee={
                                                    issue.assigne
                                                        ? { name: issue.assigne, avatar: null }
                                                        : null
                                                }
                                                priority={issue.priority}
                                                date={issue.createdOn}
                                                fromAssignee={true}
                                            />
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}