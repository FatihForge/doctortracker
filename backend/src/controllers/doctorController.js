const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const { validateCreateDoctor } = require('../validators/doctorValidator');
const { validateCreatePatient } = require('../validators/patientValidator');
const {
  escapeRegex,
  parsePagination,
  buildDateRangeFilter,
} = require('../utils/queryHelpers');

async function createDoctor(req, res, next) {
  try {
    const validation = validateCreateDoctor(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: validation.errors,
      });
    }

    const doctor = await Doctor.create(validation.data);
    return res.status(201).json({
      message: 'Doctor created successfully',
      doctor,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'A doctor with this email already exists',
      });
    }
    return next(error);
  }
}

async function getDoctors(req, res, next) {
  try {
    const { search, specialization, hospital, startDate, endDate } = req.query;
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
        { specialization: regex },
        { hospital: regex },
        { phone: regex },
        { email: regex },
      ];
    }

    if (typeof specialization === 'string' && specialization.trim()) {
      query.specialization = new RegExp(escapeRegex(specialization.trim()), 'i');
    }

    if (typeof hospital === 'string' && hospital.trim()) {
      query.hospital = new RegExp(escapeRegex(hospital.trim()), 'i');
    }

    if (dateResult.filter) {
      query.createdAt = dateResult.filter;
    }

    const [doctors, total] = await Promise.all([
      Doctor.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-__v')
        .lean(),
      Doctor.countDocuments(query),
    ]);

    const doctorIds = doctors.map((d) => d._id);
    const patientCounts = doctorIds.length
      ? await Patient.aggregate([
          { $match: { doctorId: { $in: doctorIds } } },
          { $group: { _id: '$doctorId', count: { $sum: 1 } } },
        ])
      : [];
    const countMap = new Map(
      patientCounts.map((item) => [String(item._id), item.count])
    );
    const doctorsWithCount = doctors.map((doc) => ({
      ...doc,
      patientCount: countMap.get(String(doc._id)) || 0,
    }));

    return res.status(200).json({
      doctors: doctorsWithCount,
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

async function getDoctorById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid doctor ID' });
    }

    const doctor = await Doctor.findById(id).select('-__v').lean();
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    return res.status(200).json({ doctor });
  } catch (error) {
    return next(error);
  }
}

async function updateDoctor(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid doctor ID' });
    }

    const validation = validateCreateDoctor(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: validation.errors,
      });
    }

    const doctor = await Doctor.findByIdAndUpdate(id, validation.data, {
      returnDocument: 'after',
      runValidators: true,
    }).select('-__v');

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    return res.status(200).json({
      message: 'Doctor updated successfully',
      doctor,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'A doctor with this email already exists',
      });
    }
    return next(error);
  }
}

async function getDoctorPatients(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid doctor ID' });
    }

    const doctorExists = await Doctor.exists({ _id: id });
    if (!doctorExists) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const { page, limit, skip } = parsePagination(req.query);
    const filter = { doctorId: id };

    const [patients, total] = await Promise.all([
      Patient.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-__v')
        .lean(),
      Patient.countDocuments(filter),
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

async function addPatientToDoctor(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid doctor ID' });
    }

    const doctorExists = await Doctor.exists({ _id: id });
    if (!doctorExists) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const validation = validateCreatePatient(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: validation.errors,
      });
    }

    const patient = await Patient.create({
      ...validation.data,
      doctorId: id,
    });

    return res.status(201).json({
      message: 'Patient added successfully',
      patient,
    });
  } catch (error) {
    return next(error);
  }
}

async function deletePatientFromDoctor(req, res, next) {
  try {
    const { id, patientId } = req.params;
    if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(patientId)) {
      return res.status(400).json({ message: 'Invalid doctor or patient ID' });
    }

    const doctorExists = await Doctor.exists({ _id: id });
    if (!doctorExists) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const deleted = await Patient.findOneAndDelete({
      _id: patientId,
      doctorId: id,
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Patient not found for this doctor' });
    }

    return res.status(200).json({ message: 'Patient deleted successfully' });
  } catch (error) {
    return next(error);
  }
}

async function deleteDoctor(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid doctor ID' });
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const assignedPatientsCount = await Patient.countDocuments({ doctorId: id });
    if (assignedPatientsCount > 0) {
      return res.status(409).json({
        message: `Cannot delete doctor while ${assignedPatientsCount} patient(s) are assigned. Please reassign those patients to another doctor first.`,
      });
    }

    await Doctor.deleteOne({ _id: id });
    return res.status(200).json({ message: 'Doctor deleted successfully' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createDoctor,
  getDoctors,
  getDoctorById,
  updateDoctor,
  deleteDoctor,
  getDoctorPatients,
  addPatientToDoctor,
  deletePatientFromDoctor,
};
