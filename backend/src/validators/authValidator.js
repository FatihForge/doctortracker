const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHOTO_URL_REGEX = /^(https?:\/\/.+|data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+)$/i;
const MAX_PHOTO_LENGTH = 700000;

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

function validateUpdateProfile(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, errors: ['Request body must be a JSON object'] };
  }

  const errors = [];
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const profilePhoto =
    typeof body.profilePhoto === 'string' ? body.profilePhoto.trim() : '';

  if (name.length < 2 || name.length > 100) {
    errors.push('Name must be between 2 and 100 characters');
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push('Please provide a valid email address');
  }
  if (profilePhoto) {
    if (profilePhoto.length > MAX_PHOTO_LENGTH) {
      errors.push('Profile photo is too large (max ~500KB)');
    } else if (!PHOTO_URL_REGEX.test(profilePhoto)) {
      errors.push('Profile photo must be a valid image URL or base64 image');
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: { name, email, profilePhoto },
  };
}

function validateChangePassword(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, errors: ['Request body must be a JSON object'] };
  }

  const errors = [];
  const currentPassword =
    typeof body.currentPassword === 'string' ? body.currentPassword : '';
  const newPassword =
    typeof body.newPassword === 'string' ? body.newPassword : '';

  if (!currentPassword) {
    errors.push('Current password is required');
  }
  if (newPassword.length < 6) {
    errors.push('New password must be at least 6 characters');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: { currentPassword, newPassword },
  };
}

module.exports = {
  validateLogin,
  validateUpdateProfile,
  validateChangePassword,
};
