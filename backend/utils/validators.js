const normalizeMobile = (raw = '') => {
  const digits = String(raw).replace(/[\s\-()]/g, '');
  if (digits.startsWith('+91') && digits.length === 13) {
    return digits.slice(3);
  }
  if (digits.startsWith('91') && digits.length === 12) {
    return digits.slice(2);
  }
  if (digits.startsWith('0') && digits.length === 11) {
    return digits.slice(1);
  }
  return digits;
};

const isValidMobile = (raw = '') => {
  const normalized = normalizeMobile(raw);
  // 10-digit Indian mobile starting 6-9, or international E.164 (10-15 digits with +)
  return /^[6-9]\d{9}$/.test(normalized) || /^\+\d{10,15}$/.test(normalized);
};

const isValidEmail = (email = '') => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
};

const isValidPinCode = (pin = '') => {
  return /^\d{6}$/.test(String(pin).trim());
};

const calculateAgeFromDob = (dobValue) => {
  const dob = new Date(dobValue);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
};

const validateParticipantPayload = (payload, event, { isAdminUpdate = false } = {}) => {
  const errors = {};
  const fields = event?.registrationSettings?.fields || {};
  const hasCategories = Array.isArray(event?.categories) && event.categories.length > 0;

  const isEnabled = (key) => fields[key]?.enabled !== false;
  const isRequired = (key) => isEnabled(key) && fields[key]?.required !== false;

  const fullName = String(payload.fullName || '').trim();
  if (!fullName || fullName.length < 2) {
    errors.fullName = 'Please enter a valid full name (at least 2 characters).';
  }

  const fatherName = String(payload.fatherName || '').trim();
  if (isEnabled('fatherName') && isRequired('fatherName') && fatherName.length < 2) {
    errors.fatherName = "Please enter father's name.";
  }

  let computedAge = payload.age !== undefined && payload.age !== '' ? Number(payload.age) : null;
  let parsedDob = null;
  if (isEnabled('dateOfBirth')) {
    if (payload.dateOfBirth) {
      const d = new Date(payload.dateOfBirth);
      if (Number.isNaN(d.getTime()) || d > new Date()) {
        errors.dateOfBirth = 'Please provide a valid date of birth in the past.';
      } else {
        parsedDob = d;
        computedAge = calculateAgeFromDob(d);
        if (computedAge < 5 || computedAge > 110) {
          errors.dateOfBirth = 'Participant age must be between 5 and 110 years.';
        }
      }
    } else if (computedAge !== null) {
      if (Number.isNaN(computedAge) || computedAge < 5 || computedAge > 110) {
        errors.dateOfBirth = 'Please enter a valid age between 5 and 110.';
      }
    } else if (isRequired('dateOfBirth')) {
      errors.dateOfBirth = 'Date of birth is required.';
    }
  }

  const gender = String(payload.gender || '').trim();
  if (!['Male', 'Female', 'Other'].includes(gender)) {
    errors.gender = 'Please select a valid gender.';
  }

  const rawMobile = String(payload.mobile || '').trim();
  const normalizedMobile = normalizeMobile(rawMobile);
  if (!rawMobile || !isValidMobile(rawMobile)) {
    errors.mobile = 'Please enter a valid 10-digit mobile number.';
  }

  const email = String(payload.email || '').trim().toLowerCase();
  if (isEnabled('email')) {
    if (isRequired('email') && !email) {
      errors.email = 'Email address is required.';
    } else if (email && !isValidEmail(email)) {
      errors.email = 'Please enter a valid email address.';
    }
  }

  const address = String(payload.address || '').trim();
  if (isEnabled('address') && isRequired('address') && address.length < 4) {
    errors.address = 'Please enter your complete address.';
  }

  const city = String(payload.city || '').trim();
  if (isEnabled('city') && isRequired('city') && city.length < 2) {
    errors.city = 'City is required.';
  }

  const state = String(payload.state || '').trim();
  if (isEnabled('state') && isRequired('state') && state.length < 2) {
    errors.state = 'State is required.';
  }

  const pinCode = String(payload.pinCode || '').trim();
  if (isEnabled('pinCode')) {
    if (isRequired('pinCode') && !pinCode) {
      errors.pinCode = 'PIN Code is required.';
    } else if (pinCode && !isValidPinCode(pinCode)) {
      errors.pinCode = 'PIN Code must be a valid 6-digit code.';
    }
  }

  let category = String(payload.category || '').trim();
  if (hasCategories && isEnabled('category')) {
    const allowedCategories = event.categories.map((c) => c.name);
    if (isRequired('category') && !category) {
      errors.category = 'Please select a marathon category.';
    } else if (category && !allowedCategories.includes(category)) {
      errors.category = 'Selected marathon category is not valid.';
    }
  } else {
    category = '';
  }

  const rawEmergency = String(payload.emergencyContact || '').trim();
  const normalizedEmergency = rawEmergency ? normalizeMobile(rawEmergency) : '';
  if (isEnabled('emergencyContact')) {
    if (isRequired('emergencyContact') && !rawEmergency) {
      errors.emergencyContact = 'Emergency contact number is required.';
    } else if (rawEmergency && !isValidMobile(rawEmergency)) {
      errors.emergencyContact = 'Please enter a valid 10-digit emergency contact number.';
    }
  }

  const additionalInfo = String(payload.additionalInfo || '').trim();
  if (isEnabled('additionalInfo') && isRequired('additionalInfo') && !additionalInfo) {
    errors.additionalInfo = 'Additional information is required.';
  }

  const termsAccepted = Boolean(payload.termsAccepted);
  if (!isAdminUpdate && !termsAccepted) {
    errors.termsAccepted = 'You must accept the event terms and conditions.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    cleanedData: {
      fullName,
      fatherName: isEnabled('fatherName') ? fatherName : '',
      ...(parsedDob ? { dateOfBirth: parsedDob } : {}),
      ...(computedAge !== null && !Number.isNaN(computedAge) ? { age: computedAge } : {}),
      gender,
      mobile: normalizedMobile,
      email: isEnabled('email') ? email : '',
      address: isEnabled('address') ? address : '',
      city: isEnabled('city') ? city : '',
      state: isEnabled('state') ? state : '',
      pinCode: isEnabled('pinCode') ? pinCode : '',
      category,
      emergencyContact: isEnabled('emergencyContact') ? normalizedEmergency : '',
      additionalInfo: isEnabled('additionalInfo') ? additionalInfo : '',
      termsAccepted: isAdminUpdate ? payload.termsAccepted ?? true : termsAccepted
    }
  };
};

module.exports = {
  normalizeMobile,
  isValidMobile,
  isValidEmail,
  isValidPinCode,
  calculateAgeFromDob,
  validateParticipantPayload
};
