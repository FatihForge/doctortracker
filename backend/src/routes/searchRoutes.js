const express = require('express');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const { requireAuth } = require('../middleware/authMiddleware');
const { escapeRegex } = require('../utils/queryHelpers');

const router = express.Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!rawQuery) {
      return res.status(200).json({ doctors: [], patients: [] });
    }

    const regex = new RegExp(escapeRegex(rawQuery), 'i');

    const [doctors, patients] = await Promise.all([
      Doctor.find({
        $or: [
          { name: regex },
          { specialization: regex },
          { hospital: regex },
          { phone: regex },
          { email: regex },
        ],
      })
        .sort({ createdAt: -1 })
        .limit(12)
        .select('name specialization hospital phone email photo')
        .lean(),
      Patient.find({
        $or: [
          { name: regex },
          { condition: regex },
          { phone: regex },
          { email: regex },
          { address: regex },
          { bloodGroup: regex },
        ],
      })
        .populate('doctorId', 'name specialization')
        .sort({ createdAt: -1 })
        .limit(12)
        .select('name condition phone age gender bloodGroup address photo doctorId')
        .lean(),
    ]);

    return res.status(200).json({ doctors, patients });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
