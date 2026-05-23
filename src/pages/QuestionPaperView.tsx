import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Download, Loader2, Sparkles, RotateCcw } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useSocket } from '@/hooks/useSocket';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';

const difficultyBadge: Record<string, string> = {
  Easy: 'bg-green-100 text-green-700 border-green-200',
  Moderate: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  Hard: 'bg-red-100 text-red-700 border-red-200',
};

export default function QuestionPaperView() {
  const { assignmentId } = useParams<{ assignmentId: string }>();
  const navigate = useNavigate();
  const paperRef = useRef<HTMLDivElement>(null);
  const { joinRoom } = useSocket();

  const {
    currentAssignment,
    currentQuestionPaper,
    setCurrentAssignment,
    setCurrentQuestionPaper,
    jobStatus,
    jobProgress,
    jobMessage,
    isLoading,
    setLoading,
    setError,
  } = useStore();

  const [showAnswerKey, setShowAnswerKey] = useState(false);

  useEffect(() => {
    if (assignmentId) {
      loadData();
      joinRoom(assignmentId);
    }
  }, [assignmentId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [assignment, questionPaper] = await Promise.all([
        api.getAssignment(assignmentId!),
        api.getQuestionPaper(assignmentId!).catch(() => null),
      ]);
      setCurrentAssignment(assignment);
      if (questionPaper) {
        setCurrentQuestionPaper(questionPaper);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!paperRef.current) return;

    try {
      const html2canvas = (await import('html2canvas')).default;
      const jsPDF = (await import('jspdf')).default;

      const canvas = await html2canvas(paperRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);

      let position = 0;
      let heightLeft = imgHeight * ratio;

      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight * ratio);
      heightLeft -= pdfHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight * ratio;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight * ratio);
        heightLeft -= pdfHeight;
      }

      pdf.save(`${currentAssignment?.title || 'question-paper'}.pdf`);
    } catch (err) {
      console.error('PDF download error:', err);
      alert('Failed to download PDF. Please try again.');
    }
  };

  const handleRegenerate = async () => {
    if (!assignmentId) return;
    try {
      setLoading(true);
      await api.generateQuestions(assignmentId);
      setCurrentQuestionPaper(null);
    } catch (err: any) {
      setError(err.message || 'Failed to regenerate');
    } finally {
      setLoading(false);
    }
  };

  // Loading state while AI is generating
  if (jobStatus === 'generating' || (currentAssignment?.status === 'generating' && !currentQuestionPaper)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-140px)] px-4">
        <div className="w-20 h-20 mb-6 relative">
          <div className="absolute inset-0 bg-[#FF8C42]/10 rounded-full animate-ping" />
          <div className="relative w-20 h-20 bg-[#FF8C42]/20 rounded-full flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-[#FF8C42]" />
          </div>
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">AI is generating your question paper</h2>
        <p className="text-sm text-gray-500 text-center max-w-md mb-6">
          {jobMessage || 'Our AI is crafting the perfect set of questions for your students. This may take a moment...'}
        </p>

        {/* Progress bar */}
        <div className="w-64 h-2 bg-gray-200 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-[#FF8C42] rounded-full transition-all duration-500"
            style={{ width: `${Math.max(jobProgress, 10)}%` }}
          />
        </div>
        <p className="text-xs text-gray-400">{jobProgress}% complete</p>
      </div>
    );
  }

  if (isLoading && !currentQuestionPaper) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-140px)]">
        <Loader2 className="w-8 h-8 text-[#FF8C42] animate-spin" />
      </div>
    );
  }

  if (!currentAssignment) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-140px)] px-4">
        <p className="text-gray-500 mb-4">Assignment not found</p>
        <Button onClick={() => navigate('/assignments')} variant="outline">
          Back to Assignments
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6">
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/assignments')}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">{currentAssignment.title}</h1>
              <p className="text-sm text-gray-500">
                {currentAssignment.subject} | Class {currentAssignment.className}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={handleRegenerate}
              disabled={isLoading}
              className="text-sm"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Regenerate
            </Button>
            <Button
              onClick={handleDownloadPDF}
              disabled={!currentQuestionPaper}
              className="bg-[#FF8C42] hover:bg-[#E67D3A] text-white text-sm"
            >
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Question Paper */}
      {currentQuestionPaper ? (
        <div className="max-w-4xl mx-auto">
          {/* AI Message */}
          <div className="bg-gray-900 text-white rounded-xl p-4 mb-6 flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-yellow-400 flex-shrink-0" />
            <p className="text-sm">
              Certainly! Here are customized Question Paper for your{' '}
              <span className="font-semibold">CBSE Grade {currentQuestionPaper.className} {currentQuestionPaper.subject}</span>{' '}
              classes on the NCERT chapters:
            </p>
          </div>

          {/* Paper Content */}
          <div ref={paperRef} className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            {/* School Header */}
            <div className="text-center py-6 border-b-2 border-gray-800">
              <h2 className="text-xl font-bold text-gray-900">{currentQuestionPaper.schoolName}</h2>
              <p className="text-sm text-gray-600 mt-1">Subject: {currentQuestionPaper.subject}</p>
              <p className="text-sm text-gray-600">Class: {currentQuestionPaper.className}</p>
            </div>

            {/* Exam Details */}
            <div className="flex items-center justify-between px-8 py-3 border-b border-gray-200">
              <div className="text-sm">
                <span className="font-semibold">Time Allowed: </span>
                {currentQuestionPaper.timeAllowed}
              </div>
              <div className="text-sm">
                <span className="font-semibold">Maximum Marks: </span>
                {currentQuestionPaper.maximumMarks}
              </div>
            </div>

            {/* General Instructions */}
            <div className="px-8 py-4 border-b border-gray-200">
              <p className="text-sm font-semibold mb-2">General Instructions:</p>
              <ol className="list-decimal list-inside text-sm text-gray-700 space-y-1">
                {currentQuestionPaper.generalInstructions.map((inst, i) => (
                  <li key={i}>{inst}</li>
                ))}
              </ol>
            </div>

            {/* Student Info */}
            <div className="px-8 py-4 border-b border-gray-200">
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <span className="text-sm font-semibold">Name: </span>
                  <span className="border-b border-gray-400 inline-block w-40" />
                </div>
                <div>
                  <span className="text-sm font-semibold">Roll Number: </span>
                  <span className="border-b border-gray-400 inline-block w-32" />
                </div>
                <div>
                  <span className="text-sm font-semibold">Section: </span>
                  <span className="border-b border-gray-400 inline-block w-32" />
                </div>
              </div>
            </div>

            {/* Sections */}
            <div className="px-8 py-6 space-y-8">
              {currentQuestionPaper.sections.map((section, sIndex) => (
                <div key={sIndex}>
                  <div className="text-center mb-4">
                    <h3 className="text-lg font-bold text-gray-900">{section.title}</h3>
                    <p className="text-sm text-gray-600 italic mt-1">{section.instruction}</p>
                  </div>

                  <div className="space-y-4">
                    {section.questions.map((q) => (
                      <div key={q.questionNumber} className="flex items-start gap-3">
                        <span className="text-sm font-semibold text-gray-900 mt-0.5 min-w-[24px]">
                          {q.questionNumber}.
                        </span>
                        <div className="flex-1">
                          <div className="flex items-start gap-2">
                            <span className="text-sm text-gray-800 flex-1">{q.text}</span>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <span className={`text-xs px-2 py-0.5 rounded-full border ${difficultyBadge[q.difficulty]}`}>
                                {q.difficulty}
                              </span>
                              <span className="text-xs text-gray-500 whitespace-nowrap">
                                [{q.marks} Mark{q.marks > 1 ? 's' : ''}]
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* End of Paper */}
            <div className="text-center py-4 border-t border-gray-200">
              <p className="text-sm font-semibold text-gray-500">End of Question Paper</p>
            </div>
          </div>

          {/* Answer Key Toggle */}
          {currentQuestionPaper.answerKey && currentQuestionPaper.answerKey.length > 0 && (
            <div className="mt-6">
              <button
                onClick={() => setShowAnswerKey(!showAnswerKey)}
                className="text-sm font-medium text-[#FF8C42] hover:text-[#E67D3A] transition-colors"
              >
                {showAnswerKey ? 'Hide' : 'Show'} Answer Key
              </button>

              {showAnswerKey && (
                <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-6">
                  <h3 className="text-lg font-bold text-green-900 mb-4">Answer Key</h3>
                  {currentQuestionPaper.answerKey.map((section, sIndex) => (
                    <div key={sIndex} className="mb-6">
                      <h4 className="text-sm font-semibold text-green-800 mb-2">{section.title}</h4>
                      <div className="space-y-3">
                        {section.questions.map((q) => (
                          <div key={q.questionNumber} className="flex items-start gap-2">
                            <span className="text-sm font-semibold text-green-800 min-w-[24px]">
                              {q.questionNumber}.
                            </span>
                            <p className="text-sm text-green-900">{q.answer || q.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* No question paper yet - show action */
        <div className="max-w-4xl mx-auto text-center py-12">
          <p className="text-gray-500 mb-4">No question paper generated yet.</p>
          <Button
            onClick={handleRegenerate}
            disabled={isLoading}
            className="bg-[#FF8C42] hover:bg-[#E67D3A] text-white"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 mr-2" />
            )}
            Generate Question Paper
          </Button>
        </div>
      )}
    </div>
  );
}
