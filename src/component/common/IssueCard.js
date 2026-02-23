import React from 'react';
import { useNavigate } from 'react-router-dom';
 
const IssueCard = ({ id, issueId, title, description, assignee, priority, date, fromAssignee = false, to }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    const realId = issueId ?? (typeof id === 'string' ? id.replace(/^#/, '') : id);
    if (to) {
      const path = to.replace(':id', realId).replace(':issueId', realId);
      navigate(path);
      return;
    }
    if (fromAssignee) {
      navigate(`/assignee/issue/${realId}`);
    }
  };

  const cardStyle = {
    cursor: to ? 'pointer' : fromAssignee ? 'pointer' : 'default',
    transition: to || fromAssignee ? 'transform 0.2s, box-shadow 0.2s' : 'none',
  };

  return (
    <div 
      className="issue-card" 
      style={cardStyle}
      onClick={handleClick}
      onMouseEnter={(e) => {
        if (fromAssignee || to) {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
        }
      }}
      onMouseLeave={(e) => {
        if (fromAssignee || to) {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '';
        }
      }}
    >
      <div className="issue-header">
        <span className="issue-id">{id}</span>
        <span className="issue-date">{date}</span>
      </div>    
      <div className="issue-title">{title}</div>
      <div className="issue-description">{description}</div>
      <div className="issue-footer">
        <div className="issue-assignee">
          <img src={assignee?.avatar} alt={assignee?.name} className="assignee-avatar" />
          <span>{assignee?.name || 'Unassigned'}</span>
        </div>
        <span className={`issue-priority priority-${priority?.toLowerCase()}`}>{priority}</span>
      </div>
    </div>
  );
};
 
export default IssueCard;