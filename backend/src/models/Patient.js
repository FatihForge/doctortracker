const mongoose = require('mongoose');

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    phone: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
      match: [/^\+?[0-9]{10,15}$/, 'Mobile number must be 10 to 15 digits'],
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
      minlength: [2, 'Address must be at least 2 characters'],
      maxlength: [250, 'Address cannot exceed 250 characters'],
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [0, 'Age cannot be negative'],
      max: [150, 'Age cannot exceed 150'],
    },
    gender: {
      type: String,
      trim: true,
      enum: ['', 'Male', 'Female', 'Other'],
      default: '',
    },
    bloodGroup: {
      type: String,
      trim: true,
      uppercase: true,
      enum: ['', ...BLOOD_GROUPS],
      default: '',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
      validate: {
        validator: (value) => !value || EMAIL_REGEX.test(value),
        message: 'Please provide a valid email address',
      },
    },
    photo: {
      type: String,
      trim: true,
      default: '',
    },
    visitDate: {
      type: Date,
      default: Date.now,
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
