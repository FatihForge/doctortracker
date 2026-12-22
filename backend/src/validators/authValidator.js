const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateLogin(body) {
  const errors = [];

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, errors: ['Request body must be a JSON object'] };
  }

  const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const rawPassword = typeof body.password === 'string' ? body.password : '';

  if (!rawEmail) {
    errors.push('Email is required');
  } else if (!EMAIL_REGEX.test(rawEmail)) {
    errors.push('Please provide a valid email address');
  }

  if (!rawPassword) {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      email: rawEmail,
      password: rawPassword,
    },
  };
}

module.exports = { validateLogin };
