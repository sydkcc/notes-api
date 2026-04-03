const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const {
  getNotes,
  createNote,
  getNote,
  updateNote,
  deleteNote,
  archiveNote
} = require('../controllers/notesController');

router.use(authMiddleware);

router.get('/', getNotes);
router.post('/', createNote);
router.get('/:id', getNote);
router.put('/:id', updateNote);
router.delete('/:id', deleteNote);
router.put('/:id/archive', archiveNote);

module.exports = router;