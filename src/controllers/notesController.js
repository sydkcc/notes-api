const pool = require('../config/db');

const getNotes = async (req, res) => {
  try {
    const { search, archived } = req.query;

    let query = `
      SELECT n.*, 
        COALESCE(
          json_agg(
            json_build_object('id', t.id, 'name', t.name, 'color', t.color)
          ) FILTER (WHERE t.id IS NOT NULL), '[]'
        ) as tags
      FROM notes n
      LEFT JOIN note_tags nt ON n.id = nt.note_id
      LEFT JOIN tags t ON nt.tag_id = t.id
      WHERE n.user_id = $1
    `;

    const params = [req.userId];

    if (archived !== undefined) {
      params.push(archived === 'true');
      query += ` AND n.is_archived = $${params.length}`;
    }

    if (search) {
      params.push(`%${search}%`);
      query += ` AND (n.title ILIKE $${params.length} OR n.content ILIKE $${params.length})`;
    }

    query += ` GROUP BY n.id ORDER BY n.updated_at DESC`;

    const result = await pool.query(query, params);

    res.json(result.rows);

  } catch (error) {
    console.error('HATA:', error.message);
    res.status(500).json({ error: error.message });
  }
};

const createNote = async (req, res) => {
  try {
    const { title, content } = req.body;

    const result = await pool.query(
      'INSERT INTO notes (user_id, title, content) VALUES ($1, $2, $3) RETURNING *',
      [req.userId, title, content]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    console.error('HATA:', error.message);
    res.status(500).json({ error: error.message });
  }
};

const getNote = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM notes WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Not bulunamadı' });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error('HATA:', error.message);
    res.status(500).json({ error: error.message });
  }
};

const updateNote = async (req, res) => {
  try {
    const { title, content } = req.body;

    const result = await pool.query(
      `UPDATE notes 
       SET title = $1, content = $2, updated_at = NOW() 
       WHERE id = $3 AND user_id = $4 
       RETURNING *`,
      [title, content, req.params.id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Not bulunamadı' });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error('HATA:', error.message);
    res.status(500).json({ error: error.message });
  }
};

const deleteNote = async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM notes WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Not bulunamadı' });
    }

    res.json({ message: 'Not silindi' });

  } catch (error) {
    console.error('HATA:', error.message);
    res.status(500).json({ error: error.message });
  }
};

const archiveNote = async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE notes 
       SET is_archived = NOT is_archived, updated_at = NOW() 
       WHERE id = $1 AND user_id = $2 
       RETURNING *`,
      [req.params.id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Not bulunamadı' });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error('HATA:', error.message);
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getNotes, createNote, getNote, updateNote, deleteNote, archiveNote };