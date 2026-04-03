const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const authRouter = require('./routes/auth');
app.use('/auth', authRouter);

const notesRouter = require('./routes/notes');
app.use('/notes', notesRouter);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Sunucu çalışıyor' });
});

module.exports = app;