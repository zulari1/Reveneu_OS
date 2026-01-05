import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Overview from './pages/Overview';
import Leads from './pages/Leads';
import Agents from './pages/Agents';
import Inbox from './pages/Inbox';
import Outreach from './pages/Outreach';
import Meetings from './pages/Meetings';
import WebsiteAI from './pages/WebsiteAI';
import Knowledge from './pages/Knowledge';
import Workflow from './pages/Workflow';
import Settings from './pages/Settings';
import Auth from './pages/Auth';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Public Auth Route */}
        <Route path="/auth" element={<Auth />} />
        
        {/* Protected Routes */}
        <Route path="/" element={
          <ProtectedRoute>
            <Layout><Overview /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/leads" element={
          <ProtectedRoute>
            <Layout><Leads /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/outreach" element={
          <ProtectedRoute>
            <Layout><Outreach /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/inbox" element={
          <ProtectedRoute>
            <Layout><Inbox /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/meetings" element={
          <ProtectedRoute>
            <Layout><Meetings /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/agents" element={
          <ProtectedRoute>
            <Layout><Agents /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/web-ai" element={
          <ProtectedRoute>
            <Layout><WebsiteAI /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/knowledge" element={
          <ProtectedRoute>
            <Layout><Knowledge /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/workflow" element={
          <ProtectedRoute>
            <Layout><Workflow /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/settings" element={
          <ProtectedRoute>
            <Layout><Settings /></Layout>
          </ProtectedRoute>
        } />
        
        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;