const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateCreateDoctor(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, errors: ['Request body must be a JSON object'] };
  }

  const errors = [];
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const specialization = typeof body.specialization === 'string' ? body.specialization.trim() : '';
  const hospital = typeof body.hospital === 'string' ? body.hospital.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';

  if (name.length < 2 || name.length > 120) {
    errors.push('Name must be between 2 and 120 characters');
  }
  if (specialization.length < 2 || specialization.length > 120) {
    errors.push('Specialization must be between 2 and 120 characters');
  }
  if (hospital.length < 2 || hospital.length > 150) {
    errors.push('Hospital must be between 2 and 150 characters');
  }
  if (phone.length < 6 || phone.length > 30) {
    errors.push('Phone must be between 6 and 30 characters');
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push('Please provide a valid email address');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: { name, specialization, hospital, phone, email },
  };
}

function validateCreatePatient(body) {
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

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: { name, condition },
  };
}

module.exports = {
  validateCreateDoctor,
  validateCreatePatient,
};
