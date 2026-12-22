const express = require('express');
const { requireAuth } = require('../middleware/authMiddleware');
const {
  getPatients,
  updatePatient,
  deletePatient,
  reassignPatientDoctor,
} = require('../controllers/patientController');

const router = express.Router();

router.use(requireAuth);

router.get('/', getPatients);
router.put('/:patientId', updatePatient);
router.delete('/:patientId', deletePatient);
router.patch('/:patientId/doctor', reassignPatientDoctor);

module.exports = router;
