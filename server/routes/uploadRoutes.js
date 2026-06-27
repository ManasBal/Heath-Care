'use strict';
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');
const { sendSuccess } = require('../utils/apiResponse');

router.use(protect);

router.post('/single', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
  sendSuccess(res, { url: req.file.path, public_id: req.file.filename }, 'File uploaded');
});

router.post('/multiple', upload.array('images', 5), (req, res) => {
  if (!req.files || req.files.length === 0) return res.status(400).json({ success: false, message: 'No files uploaded' });
  const files = req.files.map((f) => ({ url: f.path, public_id: f.filename }));
  sendSuccess(res, { files }, 'Files uploaded');
});

module.exports = router;
