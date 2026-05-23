import { Router } from 'express';
import { QuestionPaper } from '../models/QuestionPaper';

const router = Router();

// Get question paper by assignment ID
router.get('/by-assignment/:assignmentId', async (req, res) => {
  try {
    const questionPaper = await QuestionPaper.findOne({
      assignmentId: req.params.assignmentId,
    });

    if (!questionPaper) {
      return res.status(404).json({
        success: false,
        error: 'Question paper not found for this assignment',
      });
    }

    res.json({ success: true, data: questionPaper });
  } catch (error) {
    console.error('Error fetching question paper:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch question paper' });
  }
});

// Get question paper by ID
router.get('/:id', async (req, res) => {
  try {
    const questionPaper = await QuestionPaper.findById(req.params.id);
    if (!questionPaper) {
      return res.status(404).json({ success: false, error: 'Question paper not found' });
    }
    res.json({ success: true, data: questionPaper });
  } catch (error) {
    console.error('Error fetching question paper:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch question paper' });
  }
});

// Create question paper (internal use, typically called by worker)
router.post('/', async (req, res) => {
  try {
    const {
      assignmentId,
      schoolName,
      subject,
      className,
      timeAllowed,
      maximumMarks,
      generalInstructions,
      sections,
      answerKey,
    } = req.body;

    const questionPaper = new QuestionPaper({
      assignmentId,
      schoolName,
      subject,
      className,
      timeAllowed,
      maximumMarks,
      generalInstructions,
      sections,
      answerKey,
    });

    await questionPaper.save();
    res.status(201).json({ success: true, data: questionPaper });
  } catch (error) {
    console.error('Error creating question paper:', error);
    res.status(500).json({ success: false, error: 'Failed to create question paper' });
  }
});

export default router;
