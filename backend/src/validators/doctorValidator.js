const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9]{10,15}$/;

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
  const photo = typeof body.photo === 'string' ? body.photo.trim() : '';

  if (name.length < 2 || name.length > 120) {
    errors.push('Name must be between 2 and 120 characters');
  }
  if (specialization.length < 2 || specialization.length > 120) {
    errors.push('Specialization must be between 2 and 120 characters');
  }
  if (hospital.length < 2 || hospital.length > 150) {
    errors.push('Hospital must be between 2 and 150 characters');
  }
  if (!PHONE_REGEX.test(phone)) {
    errors.push('Phone number must contain 10 to 15 digits only');
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push('Please provide a valid email address');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: { name, specialization, hospital, phone, email, photo },
  };
}

module.exports = {
  validateCreateDoctor,
};
