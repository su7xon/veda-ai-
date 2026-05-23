import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, X, ChevronLeft, ChevronRight, Upload, Loader2, Sparkles } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { api } from '@/lib/api';
import type { QuestionType } from '@/types';
import { Button } from '@/components/ui/button';

const QUESTION_TYPE_OPTIONS = [
  'Multiple Choice Questions',
  'Short Questions',
  'Long Questions',
  'Diagram/Graph-Based Questions',
  'Numerical Problems',
  'Fill in the Blanks',
  'True or False',
  'Matching Questions',
  'Case Study Based',
];

export default function CreateAssignment() {
  const navigate = useNavigate();
  const { addAssignment, setCurrentAssignment, setLoading, isLoading } = useStore();

  const [step, setStep] = useState(1);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [className, setClassName] = useState('');
  const [schoolName, setSchoolName] = useState('Delhi Public School');
  const [dueDate, setDueDate] = useState('');
  const [questionTypes, setQuestionTypes] = useState<QuestionType[]>([
    { type: 'Multiple Choice Questions', count: 4, marks: 1 },
    { type: 'Short Questions', count: 4, marks: 2 },
  ]);
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const totalQuestions = questionTypes.reduce((sum, qt) => sum + qt.count, 0);
  const totalMarks = questionTypes.reduce((sum, qt) => sum + qt.count * qt.marks, 0);

  const addQuestionType = () => {
    const usedTypes = questionTypes.map((qt) => qt.type);
    const availableType = QUESTION_TYPE_OPTIONS.find((t) => !usedTypes.includes(t));
    if (availableType) {
      setQuestionTypes([...questionTypes, { type: availableType, count: 4, marks: 1 }]);
    }
  };

  const removeQuestionType = (index: number) => {
    if (questionTypes.length > 1) {
      setQuestionTypes(questionTypes.filter((_, i) => i !== index));
    }
  };

  const updateQuestionType = (index: number, field: keyof QuestionType, value: string | number) => {
    const updated = [...questionTypes];
    updated[index] = { ...updated[index], [field]: value };
    setQuestionTypes(updated);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (!title.trim()) newErrors.title = 'Title is required';
      if (!subject.trim()) newErrors.subject = 'Subject is required';
      if (!className.trim()) newErrors.className = 'Class is required';
      if (!schoolName.trim()) newErrors.schoolName = 'School name is required';
      if (!dueDate) newErrors.dueDate = 'Due date is required';
    }

    if (step === 2) {
      if (questionTypes.length === 0) newErrors.questionTypes = 'At least one question type is required';
      for (let i = 0; i < questionTypes.length; i++) {
        if (questionTypes[i].count <= 0) newErrors[`count_${i}`] = 'Must be at least 1';
        if (questionTypes[i].marks <= 0) newErrors[`marks_${i}`] = 'Must be at least 1';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validate()) {
      setStep(step + 1);
      setErrors({});
    }
  };

  const handlePrevious = () => {
    setStep(step - 1);
    setErrors({});
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      setLoading(true);
      const assignment = await api.createAssignment({
        title,
        subject,
        className,
        schoolName,
        dueDate,
        questionTypes,
        totalQuestions,
        totalMarks,
        additionalInfo,
      });

      addAssignment(assignment);
      setCurrentAssignment(assignment);

      // Start AI generation
      await api.generateQuestions(assignment._id);

      navigate(`/question-paper/${assignment._id}`);
    } catch (err: any) {
      console.error('Error creating assignment:', err);
      setErrors({ submit: err.message || 'Failed to create assignment' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 lg:p-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <button
            onClick={() => navigate('/assignments')}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="text-xl font-semibold text-gray-900">Create Assignment</h1>
        </div>
        <p className="text-sm text-gray-500 ml-9">Set up a new assignment for your students</p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                s === step
                  ? 'bg-[#FF8C42] text-white'
                  : s < step
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-200 text-gray-500'
              }`}
            >
              {s < step ? '✓' : s}
            </div>
            {s < 3 && (
              <div
                className={`flex-1 h-1 rounded-full ${
                  s < step ? 'bg-green-500' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {/* Step 1: Basic Info */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Assignment Details</h2>
              <p className="text-sm text-gray-500">Basic information about your assignment</p>
            </div>

            {/* File Upload */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#FF8C42] transition-colors cursor-pointer">
              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-700">Choose a file or drag & drop it here</p>
              <p className="text-xs text-gray-500 mt-1">JPEG, PNG, PDF up to 10MB</p>
              <button className="mt-3 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
                Browse Files
              </button>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Assignment Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Quiz on Electricity"
                className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent ${
                  errors.title ? 'border-red-300' : 'border-gray-200'
                }`}
              />
              {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Subject *</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Science"
                  className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent ${
                    errors.subject ? 'border-red-300' : 'border-gray-200'
                  }`}
                />
                {errors.subject && <p className="text-xs text-red-500 mt-1">{errors.subject}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Class *</label>
                <input
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="e.g., 8th"
                  className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent ${
                    errors.className ? 'border-red-300' : 'border-gray-200'
                  }`}
                />
                {errors.className && <p className="text-xs text-red-500 mt-1">{errors.className}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">School Name *</label>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="e.g., Delhi Public School"
                  className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent ${
                    errors.schoolName ? 'border-red-300' : 'border-gray-200'
                  }`}
                />
                {errors.schoolName && <p className="text-xs text-red-500 mt-1">{errors.schoolName}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Due Date *</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent ${
                    errors.dueDate ? 'border-red-300' : 'border-gray-200'
                  }`}
                />
                {errors.dueDate && <p className="text-xs text-red-500 mt-1">{errors.dueDate}</p>}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Question Types */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Question Configuration</h2>
              <p className="text-sm text-gray-500">Define question types, count, and marks</p>
            </div>

            <div className="space-y-3">
              {questionTypes.map((qt, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <select
                      value={qt.type}
                      onChange={(e) => updateQuestionType(index, 'type', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent bg-white"
                    >
                      {QUESTION_TYPE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="w-24">
                    <label className="text-xs text-gray-500 mb-1 block">Questions</label>
                    <input
                      type="number"
                      value={qt.count}
                      onChange={(e) => updateQuestionType(index, 'count', parseInt(e.target.value) || 0)}
                      min={1}
                      className={`w-full px-2 py-2 border rounded-lg text-sm text-center focus:outline-none focus:ring-2 focus:ring-[#FF8C42] ${
                        errors[`count_${index}`] ? 'border-red-300' : 'border-gray-200'
                      }`}
                    />
                  </div>
                  <div className="w-24">
                    <label className="text-xs text-gray-500 mb-1 block">Marks</label>
                    <input
                      type="number"
                      value={qt.marks}
                      onChange={(e) => updateQuestionType(index, 'marks', parseInt(e.target.value) || 0)}
                      min={1}
                      className={`w-full px-2 py-2 border rounded-lg text-sm text-center focus:outline-none focus:ring-2 focus:ring-[#FF8C42] ${
                        errors[`marks_${index}`] ? 'border-red-300' : 'border-gray-200'
                      }`}
                    />
                  </div>
                  <button
                    onClick={() => removeQuestionType(index)}
                    className="p-2 rounded-lg hover:bg-red-100 text-gray-400 hover:text-red-500 transition-colors mt-5"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={addQuestionType}
              disabled={questionTypes.length >= QUESTION_TYPE_OPTIONS.length}
              className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4" />
              Add Question Type
            </button>

            {/* Totals */}
            <div className="flex items-center justify-end gap-6 py-3 border-t border-gray-100">
              <div className="text-right">
                <p className="text-xs text-gray-500">Total Questions</p>
                <p className="text-lg font-semibold text-gray-900">{totalQuestions}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">Total Marks</p>
                <p className="text-lg font-semibold text-gray-900">{totalMarks}</p>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Additional Info */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Additional Information</h2>
              <p className="text-sm text-gray-500">
                Provide any extra details to help AI generate better questions
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Additional Instructions (Optional)
              </label>
              <textarea
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                rows={6}
                placeholder="e.g., Generate a question paper for 3 hour exam duration. Focus on chapters 5-8. Include questions on Ohm's law, circuits, and electrical safety."
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C42] focus:border-transparent resize-none"
              />
              <p className="text-xs text-gray-500 mt-1">
                {additionalInfo.length}/500 characters
              </p>
            </div>

            {/* Summary */}
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <h3 className="text-sm font-medium text-gray-900">Assignment Summary</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="text-gray-500">Title:</div>
                <div className="text-gray-900 font-medium">{title}</div>
                <div className="text-gray-500">Subject:</div>
                <div className="text-gray-900">{subject}</div>
                <div className="text-gray-500">Class:</div>
                <div className="text-gray-900">{className}</div>
                <div className="text-gray-500">Due Date:</div>
                <div className="text-gray-900">{dueDate}</div>
                <div className="text-gray-500">Total Questions:</div>
                <div className="text-gray-900 font-medium">{totalQuestions}</div>
                <div className="text-gray-500">Total Marks:</div>
                <div className="text-gray-900 font-medium">{totalMarks}</div>
              </div>
            </div>

            {errors.submit && (
              <p className="text-sm text-red-500 bg-red-50 p-3 rounded-lg">{errors.submit}</p>
            )}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-100">
          <button
            onClick={step === 1 ? () => navigate('/assignments') : handlePrevious}
            className="flex items-center gap-2 px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          {step < 3 ? (
            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={isLoading}
              className="flex items-center gap-2 px-6 py-2.5 bg-[#FF8C42] hover:bg-[#E67D3A] text-white rounded-lg text-sm font-medium"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  Generate with AI
                  <Sparkles className="w-4 h-4" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
