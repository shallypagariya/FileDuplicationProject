
import express from 'express';
import File from '../models/File.js';

const router = express.Router();

router.get('/duplicates', async (req, res) => {
  const groups = await File.aggregate([
    { $group: { _id: "$hash", count: { $sum: 1 }, docs: { $push: "$$ROOT" } } },
    { $match: { count: { $gt: 1 } } }
  ]);
  res.json({ groups });
});

export default router;
