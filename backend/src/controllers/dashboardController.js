const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const { buildDateRangeFilter } = require('../utils/queryHelpers');

function mergeDateStats(doctorRows, patientRows) {
  const byDate = new Map();

  for (const row of doctorRows) {
    byDate.set(row._id, {
      date: row._id,
      doctorsAdded: row.count,
      patientsAdded: 0,
    });
  }

  for (const row of patientRows) {
    const existing = byDate.get(row._id) || {
      date: row._id,
      doctorsAdded: 0,
      patientsAdded: 0,
    };
    existing.patientsAdded = row.count;
    byDate.set(row._id, existing);
  }

  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}

async function getDashboardStats(req, res, next) {
  try {
    const { startDate, endDate } = req.query;
    const dateResult = buildDateRangeFilter(startDate, endDate);
    if (dateResult.error) {
      return res.status(400).json({ message: dateResult.error });
    }

    const dateMatchStage = dateResult.filter
      ? [{ $match: { createdAt: dateResult.filter } }]
      : [];

    const [[doctorAgg], [patientAgg]] = await Promise.all([
      Doctor.aggregate([
        {
          $facet: {
            totalCount: [{ $count: 'count' }],
            patientsPerDoctor: [
              {
                $lookup: {
                  from: 'patients',
                  localField: '_id',
                  foreignField: 'doctorId',
                  as: 'patients',
                },
              },
              {
                $project: {
                  _id: 0,
                  doctorId: '$_id',
                  name: 1,
                  specialization: 1,
                  hospital: 1,
                  patientCount: { $size: '$patients' },
                },
              },
              { $sort: { patientCount: -1, name: 1 } },
            ],
            byDate: [
              ...dateMatchStage,
              {
                $group: {
                  _id: {
                    $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
                  },
                  count: { $sum: 1 },
                },
              },
              { $sort: { _id: 1 } },
            ],
          },
        },
      ]),
      Patient.aggregate([
        {
          $facet: {
            totalCount: [{ $count: 'count' }],
            byDate: [
              ...dateMatchStage,
              {
                $group: {
                  _id: {
                    $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
                  },
                  count: { $sum: 1 },
                },
              },
              { $sort: { _id: 1 } },
            ],
          },
        },
      ]),
    ]);

    const totalDoctors = doctorAgg?.totalCount?.[0]?.count || 0;
    const totalPatients = patientAgg?.totalCount?.[0]?.count || 0;
    const patientsPerDoctor = doctorAgg?.patientsPerDoctor || [];
    const dateStats = mergeDateStats(
      doctorAgg?.byDate || [],
      patientAgg?.byDate || []
    );

    return res.status(200).json({
      totalDoctors,
      totalPatients,
      patientsPerDoctor,
      dateStats,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getDashboardStats };
