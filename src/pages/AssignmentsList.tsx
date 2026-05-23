import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, MoreVertical, FileText, Loader2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';

const difficultyColors: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-700',
  generating: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
};

export default function AssignmentsList() {
  const { assignments, setAssignments, isLoading, setLoading, setError } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    loadAssignments();
  }, []);

  const loadAssignments = async () => {
    try {
      setLoading(true);
      const data = await api.getAssignments();
      setAssignments(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load assignments');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  // Empty state
  if (!isLoading && assignments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-140px)] px-4">
        <div className="w-48 h-48 mb-6">
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <circle cx="100" cy="100" r="80" fill="#F3F4F6" />
            <rect x="70" y="65" width="60" height="75" rx="8" fill="#E5E7EB" />
            <rect x="80" y="55" width="40" height="15" rx="4" fill="#D1D5DB" />
            <circle cx="115" cy="55" r="8" fill="#EF4444" />
            <line x1="82" y1="85" x2="118" y2="85" stroke="#9CA3AF" strokeWidth="2" />
            <line x1="82" y1="95" x2="118" y2="95" stroke="#9CA3AF" strokeWidth="2" />
            <line x1="82" y1="105" x2="118" y2="105" stroke="#9CA3AF" strokeWidth="2" />
            <line x1="82" y1="115" x2="110" y2="115" stroke="#9CA3AF" strokeWidth="2" />
            <circle cx="140" cy="130" r="15" fill="#10B981" opacity="0.2" />
            <circle cx="55" cy="75" r="12" fill="#3B82F6" opacity="0.2" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">No assignments yet</h2>
        <p className="text-sm text-gray-500 text-center max-w-md mb-6">
          Create your first assignment to start collecting and grading student submissions.
          You can set up rubrics, define marking criteria, and let AI assist with grading.
        </p>
        <Link
          to="/assignments/create"
          className="flex items-center gap-2 px-5 py-2.5 bg-[#FF8C42] hover:bg-[#E67D3A] text-white rounded-lg font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create Your First Assignment
        </Link>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Assignments</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage and create assignments for your classes.
        </p>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search assignments..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent"
          />
        </div>
        <Button
          onClick={() => navigate('/assignments/create')}
          className="bg-[#FF8C42] hover:bg-[#E67D3A] text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Assignment
        </Button>
      </div>

      {/* Loading */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-[#FF8C42] animate-spin" />
        </div>
      ) : (
        /* Assignment Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {assignments.map((assignment) => (
            <div
              key={assignment._id}
              className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer group"
              onClick={() => {
                if (assignment.status === 'completed') {
                  navigate(`/question-paper/${assignment._id}`);
                } else {
                  navigate(`/assignments/${assignment._id}`);
                }
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900 truncate group-hover:text-[#FF8C42] transition-colors">
                    {assignment.title}
                  </h3>
                </div>
                <button
                  onClick={(e) => e.stopPropagation()}
                  className="p-1 rounded-lg hover:bg-gray-100 ml-2"
                >
                  <MoreVertical className="w-4 h-4 text-gray-400" />
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">
                    Assigned on: {formatDate(assignment.createdAt)}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${difficultyColors[assignment.status]}`}>
                    {assignment.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">
                    Due: {formatDate(assignment.dueDate)}
                  </span>
                  <span className="text-gray-500">
                    {assignment.totalQuestions} Qs | {assignment.totalMarks} Marks
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500 pt-1 border-t border-gray-100">
                  <FileText className="w-3.5 h-3.5" />
                  <span>{assignment.subject}</span>
                  <span className="text-gray-300">|</span>
                  <span>Class {assignment.className}</span>
                </div>
              </div>

              {assignment.status === 'completed' && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <span className="text-xs font-medium text-[#FF8C42]">
                    View Question Paper &rarr;
                  </span>
                </div>
              )}

              {assignment.status === 'generating' && (
                <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 text-yellow-500 animate-spin" />
                  <span className="text-xs text-yellow-600">AI is generating questions...</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
