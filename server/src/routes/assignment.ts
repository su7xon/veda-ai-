import { Router } from 'express';
import { Assignment } from '../models/Assignment';
import { addQuestionGenerationJob } from '../services/queue';
import { emitJobUpdate } from '../services/socket';

const router = Router();

// Get all assignments
router.get('/', async (req, res) => {
  try {
    const assignments = await Assignment.find().sort({ createdAt: -1 });
    res.json({ success: true, data: assignments });
  } catch (error) {
    console.error('Error fetching assignments:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch assignments' });
  }
});

// Get single assignment
router.get('/:id', async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Assignment not found' });
    }
    res.json({ success: true, data: assignment });
  } catch (error) {
    console.error('Error fetching assignment:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch assignment' });
  }
});

// Create assignment
router.post('/', async (req, res) => {
  try {
    const {
      title,
      subject,
      className,
      schoolName,
      dueDate,
      questionTypes,
      totalQuestions,
      totalMarks,
      additionalInfo,
      fileUrl,
    } = req.body;

    // Validation
    if (!title || !subject || !className || !schoolName || !dueDate || !questionTypes?.length) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
      });
    }

    if (totalQuestions <= 0 || totalMarks <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Total questions and marks must be positive',
      });
    }

    for (const qt of questionTypes) {
      if (!qt.type || qt.count <= 0 || qt.marks <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid question type data',
        });
      }
    }

    const assignment = new Assignment({
      title,
      subject,
      className,
      schoolName,
      dueDate,
      questionTypes,
      totalQuestions,
      totalMarks,
      additionalInfo: additionalInfo || '',
      fileUrl,
      status: 'draft',
    });

    await assignment.save();
    res.status(201).json({ success: true, data: assignment });
  } catch (error) {
    console.error('Error creating assignment:', error);
    res.status(500).json({ success: false, error: 'Failed to create assignment' });
  }
});

// Generate questions (trigger AI)
router.post('/:id/generate', async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Assignment not found' });
    }

    if (assignment.status === 'generating') {
      return res.status(400).json({
        success: false,
        error: 'Generation already in progress',
      });
    }

    // Update status
    assignment.status = 'generating';
    await assignment.save();

    // Add job to queue
    const jobId = await addQuestionGenerationJob(assignment._id.toString());
    assignment.jobId = jobId?.toString();
    await assignment.save();

    // Emit socket event
    emitJobUpdate(assignment._id.toString(), 'generating', {
      message: 'Question generation started',
    });

    res.json({
      success: true,
      data: { assignment, jobId },
      message: 'Question generation started',
    });
  } catch (error) {
    console.error('Error starting generation:', error);
    res.status(500).json({ success: false, error: 'Failed to start generation' });
  }
});

// Update assignment
router.put('/:id', async (req, res) => {
  try {
    const assignment = await Assignment.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Assignment not found' });
    }
    res.json({ success: true, data: assignment });
  } catch (error) {
    console.error('Error updating assignment:', error);
    res.status(500).json({ success: false, error: 'Failed to update assignment' });
  }
});

// Delete assignment
router.delete('/:id', async (req, res) => {
  try {
    const assignment = await Assignment.findByIdAndDelete(req.params.id);
    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Assignment not found' });
    }
    res.json({ success: true, message: 'Assignment deleted' });
  } catch (error) {
    console.error('Error deleting assignment:', error);
    res.status(500).json({ success: false, error: 'Failed to delete assignment' });
  }
});

export default router;
