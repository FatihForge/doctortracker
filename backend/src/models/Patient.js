const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Patient name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [120, 'Name cannot exceed 120 characters'],
    },
    condition: {
      type: String,
      required: [true, 'Condition is required'],
      trim: true,
      minlength: [2, 'Condition must be at least 2 characters'],
      maxlength: [200, 'Condition cannot exceed 200 characters'],
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: [true, 'Doctor reference is required'],
      validate: {
        validator: async function (value) {
          if (!value) return false;
          const exists = await mongoose.model('Doctor').exists({ _id: value });
          return Boolean(exists);
        },
        message: 'Referenced doctor does not exist',
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

patientSchema.index({ doctorId: 1, createdAt: -1 });
patientSchema.index({ condition: 1 });
patientSchema.index({ name: 1 });
patientSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Patient', patientSchema);
