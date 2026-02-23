import axios from "axios";
 
const API_BASE = process.env.REACT_APP_API_BASE_URL || "http://localhost:9999";
 
export const getProjectsByOwnerId = async (ownerId) => {
  const res = await axios.get(`${API_BASE}/api/project/owner/${ownerId}`);
  return res.data;
};

export const createProject = async (project) => {
  try {
    const res = await axios.post(`${API_BASE}/api/project`, project, {
      headers: { "Content-Type": "application/json" },
    });
    return res.data;
  } catch (err) {
    const serverMsg = err?.response?.data?.message || err?.response?.data || err.message;
    throw new Error(serverMsg);
  }
};

export const getIssuesByProjectId = async (projectId) => {
  const res = await axios.get(`${API_BASE}/api/project/${projectId}/issues`);
  return res.data;
};
