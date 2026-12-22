const express = require('express');
const { requireAuth } = require('../middleware/authMiddleware');
const {
  createDoctor,
  getDoctors,
  getDoctorById,
  deleteDoctor,
  getDoctorPatients,
  addPatientToDoctor,
  deletePatientFromDoctor,
} = require('../controllers/doctorController');

const router = express.Router();

router.use(requireAuth);

router.post('/', createDoctor);
router.get('/', getDoctors);
router.get('/:id', getDoctorById);
router.delete('/:id', deleteDoctor);
router.get('/:id/patients', getDoctorPatients);
router.post('/:id/patients', addPatientToDoctor);
router.delete('/:id/patients/:patientId', deletePatientFromDoctor);

module.exports = router;
