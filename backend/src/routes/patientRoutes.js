const express = require('express');
const { requireAuth } = require('../middleware/authMiddleware');
const {
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient,
  reassignPatientDoctor,
} = require('../controllers/patientController');

const router = express.Router();

router.use(requireAuth);

router.get('/', getPatients);
router.get('/:patientId', getPatientById);
router.put('/:patientId', updatePatient);
router.delete('/:patientId', deletePatient);
router.patch('/:patientId/doctor', reassignPatientDoctor);

module.exports = router;
