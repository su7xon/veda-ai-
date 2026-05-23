import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import AssignmentsList from '@/pages/AssignmentsList';
import CreateAssignment from '@/pages/CreateAssignment';
import QuestionPaperView from '@/pages/QuestionPaperView';
import { useSocket } from '@/hooks/useSocket';

function AppContent() {
  // Initialize WebSocket connection
  useSocket();

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/assignments" replace />} />
        <Route path="/assignments" element={<AssignmentsList />} />
        <Route path="/assignments/create" element={<CreateAssignment />} />
        <Route path="/question-paper/:assignmentId" element={<QuestionPaperView />} />
        <Route path="*" element={<Navigate to="/assignments" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return <AppContent />;
}
