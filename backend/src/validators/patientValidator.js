const mongoose = require('mongoose');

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

function validateUpdatePatient(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, errors: ['Request body must be a JSON object'] };
  }

  const errors = [];
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const condition = typeof body.condition === 'string' ? body.condition.trim() : '';

  if (name.length < 2 || name.length > 120) {
    errors.push('Patient name must be between 2 and 120 characters');
  }
  if (condition.length < 2 || condition.length > 200) {
    errors.push('Condition must be between 2 and 200 characters');
  }

  let doctorId;
  if (body.doctorId !== undefined && body.doctorId !== null && body.doctorId !== '') {
    if (typeof body.doctorId !== 'string' || !mongoose.isValidObjectId(body.doctorId.trim())) {
      errors.push('Invalid doctorId');
    } else {
      doctorId = body.doctorId.trim();
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      name,
      condition,
      ...(doctorId ? { doctorId } : {}),
    },
  };
}

module.exports = { validateReassignDoctor, validateUpdatePatient };
