const mongoose = require('mongoose');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const {
  validateReassignDoctor,
  validateUpdatePatient,
} = require('../validators/patientValidator');
const {
  escapeRegex,
  parsePagination,
  buildDateRangeFilter,
} = require('../utils/queryHelpers');

async function getPatients(req, res, next) {
  try {
    const { search, condition, doctorId, startDate, endDate } = req.query;
    const { page, limit, skip } = parsePagination(req.query);

    const dateResult = buildDateRangeFilter(startDate, endDate);
    if (dateResult.error) {
      return res.status(400).json({ message: dateResult.error });
    }

    const query = {};

    if (typeof search === 'string' && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [
        { name: regex },
        { condition: regex },
        { phone: regex },
        { email: regex },
        { address: regex },
        { bloodGroup: regex },
      ];
    }

    if (typeof condition === 'string' && condition.trim()) {
      query.condition = new RegExp(escapeRegex(condition.trim()), 'i');
    }

    if (typeof doctorId === 'string' && doctorId.trim()) {
      if (!mongoose.isValidObjectId(doctorId.trim())) {
        return res.status(400).json({ message: 'Invalid doctorId filter' });
      }
      query.doctorId = doctorId.trim();
    }

    if (dateResult.filter) {
      query.createdAt = dateResult.filter;
    }

    const [patients, total] = await Promise.all([
      Patient.find(query)
        .populate('doctorId', 'name specialization hospital')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-__v')
        .lean(),
      Patient.countDocuments(query),
    ]);

    return res.status(200).json({
      patients,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function getPatientById(req, res, next) {
  try {
    const { patientId } = req.params;
    if (!mongoose.isValidObjectId(patientId)) {
      return res.status(400).json({ message: 'Invalid patient ID' });
    }

    const patient = await Patient.findById(patientId)
      .populate('doctorId', 'name specialization hospital phone email photo')
      .select('-__v')
      .lean();

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    return res.status(200).json({ patient });
  } catch (error) {
    return next(error);
  }
}

async function updatePatient(req, res, next) {
  try {
    const { patientId } = req.params;
    if (!mongoose.isValidObjectId(patientId)) {
      return res.status(400).json({ message: 'Invalid patient ID' });
    }

    const validation = validateUpdatePatient(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: validation.errors,
      });
    }

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    if (validation.data.doctorId) {
      const doctorExists = await Doctor.exists({ _id: validation.data.doctorId });
      if (!doctorExists) {
        return res.status(404).json({ message: 'Target doctor not found' });
      }
      patient.doctorId = validation.data.doctorId;
    }

    patient.name = validation.data.name;
    patient.condition = validation.data.condition;
    patient.phone = validation.data.phone;
    patient.address = validation.data.address;
    patient.age = validation.data.age;
    patient.gender = validation.data.gender;
    patient.bloodGroup = validation.data.bloodGroup;
    patient.email = validation.data.email;
    patient.photo = validation.data.photo;
    if (validation.data.visitDate) {
      patient.visitDate = validation.data.visitDate;
    }
    await patient.save();
    await patient.populate('doctorId', 'name specialization hospital');

    return res.status(200).json({
      message: 'Patient updated successfully',
      patient,
    });
  } catch (error) {
    return next(error);
  }
}

async function deletePatient(req, res, next) {
  try {
    const { patientId } = req.params;
    if (!mongoose.isValidObjectId(patientId)) {
      return res.status(400).json({ message: 'Invalid patient ID' });
    }

    const deleted = await Patient.findByIdAndDelete(patientId);
    if (!deleted) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    return res.status(200).json({ message: 'Patient deleted successfully' });
  } catch (error) {
    return next(error);
  }
}

async function reassignPatientDoctor(req, res, next) {
  try {
    const { patientId } = req.params;
    if (!mongoose.isValidObjectId(patientId)) {
      return res.status(400).json({ message: 'Invalid patient ID' });
    }

    const validation = validateReassignDoctor(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: validation.errors,
      });
    }

    const { doctorId } = validation.data;

    const [patient, doctorExists] = await Promise.all([
      Patient.findById(patientId),
      Doctor.exists({ _id: doctorId }),
    ]);

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    if (!doctorExists) {
      return res.status(404).json({ message: 'Target doctor not found' });
    }

    patient.doctorId = doctorId;
    await patient.save();

    return res.status(200).json({
      message: 'Patient reassigned to doctor successfully',
      patient,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient,
  reassignPatientDoctor,
};
