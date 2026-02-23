 
import axios from "axios";
 
const API_BASE = process.env.REACT_APP_API_BASE_URL || "http://localhost:9999";
 
const IssueService = {
  async createIssue(payload) {
    try {
      const res = await axios.post(`${API_BASE}/api/issues`, payload, {
        headers: { "Content-Type": "application/json" },
      });
      return res.data;
    } catch (err) {
      // Normalize axios/server error for callers
      const serverMsg = err?.response?.data?.message || err?.response?.data || err.message;
      throw new Error(serverMsg);
    }
  },
  async getIssuesByProjectId(projectId) {
    const res = await axios.get(`${API_BASE}/api/issues/project/${projectId}`);
    return res.data;
  },
 
  async getIssuesByOwnerId(ownerId) {
    const res = await axios.get(`${API_BASE}/api/issues/owner/${ownerId}`);
    return res.data;
  },
 
  async getIssuesByAssigneeId(assigneeId) {
    const res = await axios.get(`${API_BASE}/api/issues/assignee/${assigneeId}`);
    return res.data;
  },

  async getIssueById(issueId) {
    const res = await axios.get(`${API_BASE}/api/issues/${issueId}`);
    return res.data;
  },

  async updateIssue(issueId, payload) {
    try {
      const res = await axios.put(`${API_BASE}/api/issues/${issueId}`, payload, {
        headers: { "Content-Type": "application/json" },
      });
      return res.data;
    } catch (err) {
      const serverMsg = err?.response?.data?.message || err?.response?.data || err.message;
      throw new Error(serverMsg);
    }
  },
};

export default IssueService;
