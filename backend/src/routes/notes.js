import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

const TITLE_MAX = 255;
const CONTENT_MAX = 20000;

/** Validates the request body. Returns { errors, data }. */
function validateNote(body) {
  const errors = {};
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const content = typeof body?.content === 'string' ? body.content.trim() : '';

  if (!title) errors.title = 'Title is required.';
  else if (title.length > TITLE_MAX) errors.title = `Title must be at most ${TITLE_MAX} characters.`;

  if (!content) errors.content = 'Content is required.';
  else if (content.length > CONTENT_MAX) errors.content = `Content must be at most ${CONTENT_MAX} characters.`;

  return { errors, data: { title, content } };
}

/** Parses :id and rejects anything that is not a positive integer. */
function parseId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid note id.' });
    return null;
  }
  return id;
}

async function findNote(id) {
  const [rows] = await pool.query('SELECT * FROM notes WHERE id = ?', [id]);
  return rows[0] || null;
}

// GET /api/notes?search=term  -> list all notes (newest first), optional search
router.get('/', async (req, res, next) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    let rows;
    if (search) {
      const like = `%${search}%`;
      [rows] = await pool.query(
        'SELECT * FROM notes WHERE title LIKE ? OR content LIKE ? ORDER BY updated_at DESC, id DESC',
        [like, like]
      );
    } else {
      [rows] = await pool.query('SELECT * FROM notes ORDER BY updated_at DESC, id DESC');
    }
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/notes/:id  -> one note
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req, res);
    if (id === null) return;
    const note = await findNote(id);
    if (!note) return res.status(404).json({ error: 'Note not found.' });
    res.json(note);
  } catch (err) {
    next(err);
  }
});

// POST /api/notes  -> create
router.post('/', async (req, res, next) => {
  try {
    const { errors, data } = validateNote(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Validation failed.', details: errors });

    const [result] = await pool.query('INSERT INTO notes (title, content) VALUES (?, ?)', [data.title, data.content]);
    const note = await findNote(result.insertId);
    res.status(201).json(note);
  } catch (err) {
    next(err);
  }
});

// PUT /api/notes/:id  -> update
router.put('/:id', async (req, res, next) => {
  try {
    const id = parseId(req, res);
    if (id === null) return;
    const { errors, data } = validateNote(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Validation failed.', details: errors });

    const [result] = await pool.query('UPDATE notes SET title = ?, content = ? WHERE id = ?', [data.title, data.content, id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Note not found.' });
    res.json(await findNote(id));
  } catch (err) {
    next(err);
  }
});

// DELETE /api/notes/:id  -> delete
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseId(req, res);
    if (id === null) return;
    const [result] = await pool.query('DELETE FROM notes WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Note not found.' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
