const mongoose = require('mongoose');

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validatePatientBaseFields(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, errors: ['Request body must be a JSON object'] };
  }

  const errors = [];
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const condition = typeof body.condition === 'string' ? body.condition.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const address = typeof body.address === 'string' ? body.address.trim() : '';
  const bloodGroup =
    typeof body.bloodGroup === 'string' ? body.bloodGroup.trim().toUpperCase() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const photo = typeof body.photo === 'string' ? body.photo.trim() : '';

  const rawAge = body.age;
  const parsedAge =
    rawAge === '' || rawAge === null || rawAge === undefined
      ? NaN
      : Number(rawAge);

  if (name.length < 2 || name.length > 120) {
    errors.push('Patient name must be between 2 and 120 characters');
  }
  if (condition.length < 2 || condition.length > 200) {
    errors.push('Condition must be between 2 and 200 characters');
  }
  if (phone.length < 6 || phone.length > 30) {
    errors.push('Mobile number must be between 6 and 30 characters');
  }
  if (address.length < 2 || address.length > 250) {
    errors.push('Address must be between 2 and 250 characters');
  }
  if (!Number.isFinite(parsedAge) || parsedAge < 0 || parsedAge > 150) {
    errors.push('Age must be a valid number between 0 and 150');
  }
  if (bloodGroup && !BLOOD_GROUPS.includes(bloodGroup)) {
    errors.push('Invalid blood group');
  }
  if (email && !EMAIL_REGEX.test(email)) {
    errors.push('Please provide a valid email address');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      name,
      condition,
      phone,
      address,
      age: parsedAge,
      bloodGroup,
      email,
      photo,
    },
  };
}

function validateCreatePatient(body) {
  return validatePatientBaseFields(body);
}

function validateUpdatePatient(body) {
  const base = validatePatientBaseFields(body);
  if (!base.valid) {
    return base;
  }

  let doctorId;
  if (body.doctorId !== undefined && body.doctorId !== null && body.doctorId !== '') {
    if (typeof body.doctorId !== 'string' || !mongoose.isValidObjectId(body.doctorId.trim())) {
      return { valid: false, errors: ['Invalid doctorId'] };
    }
    doctorId = body.doctorId.trim();
  }

  return {
    valid: true,
    data: {
      ...base.data,
      ...(doctorId ? { doctorId } : {}),
    },
  };
}

function validateReassignDoctor(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, errors: ['Request body must be a JSON object'] };
  }

  const doctorId = typeof body.doctorId === 'string' ? body.doctorId.trim() : '';

  if (!doctorId) {
    return { valid: false, errors: ['doctorId is required'] };
  }

  if (!mongoose.isValidObjectId(doctorId)) {
    return { valid: false, errors: ['Invalid doctorId'] };
  }

  return { valid: true, data: { doctorId } };
}

module.exports = {
  validateCreatePatient,
  validateUpdatePatient,
  validateReassignDoctor,
};
