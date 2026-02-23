
import './App.css';
import SignUpForm from './component/common/SignUpForm';
import LoginForm from './component/common/LoginForm';
import { AuthProvider } from './context/AuthContext';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import NavaBar from './component/common/NavaBar';
import CreateProjectForm from './component/owner/CreateProjectForm';
import CreateIssueForm from './component/owner/CreateIssueForm';
import AssigneeDashboard from './component/assignee/AssigneDashboard';
import IssueDetails from './component/assignee/IssueDetails';
import ProjectDashboard from './component/owner/ProjectDashboard';
import EditIssue from './component/owner/EditIssue';




function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavaBar />
        <div className="d-flex flex-column min-vh-100" style={{ width: '95%', margin: '0 auto' }}>
          <main className="flex-grow-1">
            <div style={{ padding: '0 20px' }}>
              <Routes>
                <Route path="/signUp" element={<SignUpForm />} />
                <Route path="/login" element={<LoginForm />} />
                <Route path="/" element={<LoginForm />} />
               
                <Route path="/assignee/dashboard" element={<AssigneeDashboard />} />
                <Route path="/assignee/issue/:issueId" element={<IssueDetails />} />
                <Route path="/owner/dashboard" element={<ProjectDashboard />} />  
                <Route path='/owner/createProject' element={<CreateProjectForm  />} />
                <Route path='/owner/createIssue' element={<CreateIssueForm />} />  
                <Route path='/owner/projectDashboard' element={<ProjectDashboard />} />    
                <Route path='/owner/editIssue/:issueId' element={<EditIssue />} />
              </Routes>
            </div>
          </main>
           
         
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
export default App;
