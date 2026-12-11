import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  Loader2,
  Lock,
  Send,
  ShieldAlert
} from 'lucide-react';
import { participantApi } from '../services/api';
import { useToast } from '../hooks/useToast';
import RegistrationSuccess from './RegistrationSuccess';
import TermsModal from './TermsModal';

const initialFormState = {
  fullName: '',
  fatherName: '',
  dateOfBirth: '',
  gender: '',
  mobile: '',
  email: '',
  address: '',
  city: '',
  state: '',
  pinCode: '',
  category: '',
  emergencyContact: '',
  additionalInfo: '',
  termsAccepted: false
};

const calculateAge = (dobStr) => {
  if (!dobStr) return null;
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
};

const normalizeMobile = (raw = '') => {
  const digits = String(raw).replace(/[\s\-()]/g, '');
  if (digits.startsWith('+91') && digits.length === 13) return digits.slice(3);
  if (digits.startsWith('91') && digits.length === 12) return digits.slice(2);
  if (digits.startsWith('0') && digits.length === 11) return digits.slice(1);
  return digits;
};

const isValidMobile = (val) => {
  const clean = normalizeMobile(val);
  return /^[6-9]\d{9}$/.test(clean) || /^\+\d{10,15}$/.test(clean);
};

const RegistrationForm = ({ event, onSuccess }) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [termsOpen, setTermsOpen] = useState(false);
  const submitLockRef = useRef(false);

  const fieldsConfig = event?.registrationSettings?.fields || {};
  const hasCategories = Array.isArray(event?.categories) && event.categories.length > 0;
  const isRegistrationOpen = event?.status === 'Registration Open';

  const isEnabled = (key) => fieldsConfig[key]?.enabled !== false;
  const isRequired = (key) => isEnabled(key) && fieldsConfig[key]?.required !== false;
  const getLabel = (key, fallback) => fieldsConfig[key]?.label || fallback;

  const computedAge = useMemo(() => calculateAge(formData.dateOfBirth), [formData.dateOfBirth]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const validate = () => {
    const nextErrors = {};

    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (minimum 2 characters).';
    }
    if (isEnabled('fatherName') && isRequired('fatherName') && formData.fatherName.trim().length < 2) {
      nextErrors.fatherName = "Please enter father's name.";
    }
    if (isEnabled('dateOfBirth')) {
      if (isRequired('dateOfBirth') && !formData.dateOfBirth) {
        nextErrors.dateOfBirth = 'Date of birth is required.';
      } else if (formData.dateOfBirth) {
        const age = calculateAge(formData.dateOfBirth);
        if (age === null || age < 5 || age > 110) {
          nextErrors.dateOfBirth = 'Participant age must be between 5 and 110 years.';
        }
      }
    }
    if (!['Male', 'Female', 'Other'].includes(formData.gender)) {
      nextErrors.gender = 'Please select your gender.';
    }
    if (!formData.mobile.trim() || !isValidMobile(formData.mobile)) {
      nextErrors.mobile = 'Please enter a valid 10-digit mobile number.';
    }
    if (isEnabled('email')) {
      if (isRequired('email') && !formData.email.trim()) {
        nextErrors.email = 'Email address is required.';
      } else if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        nextErrors.email = 'Please enter a valid email address.';
      }
    }
    if (isEnabled('address') && isRequired('address') && formData.address.trim().length < 4) {
      nextErrors.address = 'Please enter your full address.';
    }
    if (isEnabled('city') && isRequired('city') && formData.city.trim().length < 2) {
      nextErrors.city = 'City is required.';
    }
    if (isEnabled('state') && isRequired('state') && formData.state.trim().length < 2) {
      nextErrors.state = 'State is required.';
    }
    if (isEnabled('pinCode')) {
      if (isRequired('pinCode') && !formData.pinCode.trim()) {
        nextErrors.pinCode = 'PIN Code is required.';
      } else if (formData.pinCode.trim() && !/^\d{6}$/.test(formData.pinCode.trim())) {
        nextErrors.pinCode = 'Enter a valid 6-digit PIN Code.';
      }
    }
    if (hasCategories && isEnabled('category') && isRequired('category') && !formData.category) {
      nextErrors.category = 'Please choose a marathon category.';
    }
    if (isEnabled('emergencyContact')) {
      if (isRequired('emergencyContact') && !formData.emergencyContact.trim()) {
        nextErrors.emergencyContact = 'Emergency contact number is required.';
      } else if (formData.emergencyContact.trim() && !isValidMobile(formData.emergencyContact)) {
        nextErrors.emergencyContact = 'Please enter a valid 10-digit emergency number.';
      }
    }
    if (isEnabled('additionalInfo') && isRequired('additionalInfo') && !formData.additionalInfo.trim()) {
      nextErrors.additionalInfo = 'Additional information is required.';
    }
    if (!formData.termsAccepted) {
      nextErrors.termsAccepted = 'Please accept the event terms and conditions to proceed.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    if (!validate()) {
      toast.error('Please fill in all required fields accurately.');
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        age: computedAge ?? undefined
      };
      const response = await participantApi.register(payload);
      setSubmissionResult(response);
      toast.success(response.message || 'Your registration has been submitted successfully!');
      if (onSuccess) onSuccess(response);
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      if (serverErrors && typeof serverErrors === 'object') {
        setErrors(serverErrors);
      }
      const message =
        err.response?.data?.message || 'Unable to submit registration. Please try again.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
      submitLockRef.current = false;
    }
  };

  const handleReset = () => {
    setFormData(initialFormState);
    setErrors({});
    setSubmissionResult(null);
  };

  if (submissionResult) {
    return <RegistrationSuccess result={submissionResult} onReset={handleReset} />;
  }

  if (!isRegistrationOpen) {
    return (
      <div className="glass-blush rounded-3xl p-8 sm:p-10 text-center max-w-2xl mx-auto border border-maroon-200 shadow-maroon-sm">
        <div className="w-14 h-14 rounded-2xl bg-maroon-100 text-maroon-700 flex items-center justify-center mx-auto mb-4">
          <Lock className="w-7 h-7" />
        </div>
        <span className="inline-block px-3.5 py-1 rounded-full bg-maroon-700 text-white text-xs font-bold uppercase tracking-wider mb-3">
          Status: {event?.status || 'Closed'}
        </span>
        <h3 className="font-display text-2xl font-bold text-maroon-950">
          {event?.status === 'Upcoming'
            ? 'Registrations Opening Soon'
            : event?.status === 'Completed'
            ? 'Thank You for Making This Marathon Memorable'
            : 'Registrations Are Currently Closed'}
        </h3>
        <p className="mt-2.5 text-sm text-maroon-800/80 max-w-md mx-auto">
          {event?.status === 'Upcoming'
            ? 'Our registration portal is getting ready. Please check back shortly to secure your spot.'
            : 'Online submissions are currently paused by the event organizers.'}
        </p>
      </div>
    );
  }

  const inputBaseClass = (fieldName) =>
    `w-full rounded-xl border px-3.5 sm:px-4 py-3 text-base sm:text-sm text-maroon-950 bg-white placeholder:text-maroon-400/80 transition-colors focus:outline-none focus:ring-2 ${
      errors[fieldName]
        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
        : 'border-maroon-200 focus:border-maroon-600 focus:ring-maroon-200/70'
    }`;

  const renderLabel = (key, fallback, alwaysRequired = false) => {
    const req = alwaysRequired || isRequired(key);
    return (
      <label htmlFor={`reg-${key}`} className="block text-xs sm:text-sm font-semibold text-maroon-900 mb-1.5">
        {getLabel(key, fallback)}
        {req ? <span className="text-rose-600 ml-1">*</span> : <span className="text-maroon-400 font-normal ml-1">(Optional)</span>}
      </label>
    );
  };

  const renderError = (fieldName) =>
    errors[fieldName] ? (
      <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-600">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{errors[fieldName]}</span>
      </p>
    ) : null;

  return (
    <>
      <motion.form
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.45 }}
        onSubmit={handleSubmit}
        noValidate
        className="glass-blush rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 shadow-maroon-md border border-maroon-200/80 max-w-4xl mx-auto"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-6 mb-6 border-b border-maroon-200/70">
          <div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-maroon-900 tracking-wide">
              Participant Registration Form
            </h3>
            <p className="text-xs sm:text-sm text-maroon-700/80 mt-1">
              Fields marked with <span className="text-rose-600 font-bold">*</span> are required.
            </p>
          </div>
          <span className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Registration Open
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Full Name */}
          <div>
            {renderLabel('fullName', 'Full Name', true)}
            <input
              id="reg-fullName"
              name="fullName"
              type="text"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter participant's full name"
              className={inputBaseClass('fullName')}
              required
            />
            {renderError('fullName')}
          </div>

          {/* Father's Name */}
          {isEnabled('fatherName') && (
            <div>
              {renderLabel('fatherName', "Father's Name")}
              <input
                id="reg-fatherName"
                name="fatherName"
                type="text"
                value={formData.fatherName}
                onChange={handleChange}
                placeholder="Enter father's full name"
                className={inputBaseClass('fatherName')}
              />
              {renderError('fatherName')}
            </div>
          )}

          {/* Date of Birth + Live Age */}
          {isEnabled('dateOfBirth') && (
            <div>
              <div className="flex items-center justify-between">
                {renderLabel('dateOfBirth', 'Date of Birth')}
                {computedAge !== null && computedAge >= 5 && computedAge <= 110 && (
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-maroon-100 text-maroon-700 mb-1.5">
                    Age: {computedAge} yrs
                  </span>
                )}
              </div>
              <input
                id="reg-dateOfBirth"
                name="dateOfBirth"
                type="date"
                max={new Date().toISOString().split('T')[0]}
                value={formData.dateOfBirth}
                onChange={handleChange}
                className={inputBaseClass('dateOfBirth')}
              />
              {renderError('dateOfBirth')}
            </div>
          )}

          {/* Gender */}
          <div>
            {renderLabel('gender', 'Gender', true)}
            <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
              {['Male', 'Female', 'Other'].map((option) => {
                const active = formData.gender === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() =>
                      handleChange({ target: { name: 'gender', value: option, type: 'text' } })
                    }
                    className={`py-3 px-2 sm:px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                      active
                        ? 'bg-maroon-700 text-white border-maroon-700 shadow-maroon-sm'
                        : 'bg-white text-maroon-900 border-maroon-200 hover:border-maroon-400'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {renderError('gender')}
          </div>

          {/* Mobile Number */}
          <div>
            {renderLabel('mobile', 'Mobile Number', true)}
            <input
              id="reg-mobile"
              name="mobile"
              type="tel"
              inputMode="numeric"
              value={formData.mobile}
              onChange={handleChange}
              placeholder="10-digit mobile number (e.g., 9876543210)"
              className={inputBaseClass('mobile')}
              required
            />
            {renderError('mobile')}
          </div>

          {/* Email */}
          {isEnabled('email') && (
            <div>
              {renderLabel('email', 'Email Address')}
              <input
                id="reg-email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className={inputBaseClass('email')}
              />
              {renderError('email')}
            </div>
          )}

          {/* Emergency Contact */}
          {isEnabled('emergencyContact') && (
            <div>
              {renderLabel('emergencyContact', 'Emergency Contact Number')}
              <input
                id="reg-emergencyContact"
                name="emergencyContact"
                type="tel"
                inputMode="numeric"
                value={formData.emergencyContact}
                onChange={handleChange}
                placeholder="Parent / guardian / emergency contact"
                className={inputBaseClass('emergencyContact')}
              />
              {renderError('emergencyContact')}
            </div>
          )}

          {/* Marathon Category (only if categories exist in Event settings) */}
          {hasCategories && isEnabled('category') && (
            <div>
              {renderLabel('category', 'Marathon Category')}
              <select
                id="reg-category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className={inputBaseClass('category')}
              >
                <option value="">Select category / distance</option>
                {event.categories.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name} {cat.distance ? `(${cat.distance})` : ''}
                  </option>
                ))}
              </select>
              {renderError('category')}
            </div>
          )}

          {/* Full Address */}
          {isEnabled('address') && (
            <div className="md:col-span-2">
              {renderLabel('address', 'Full Address')}
              <input
                id="reg-address"
                name="address"
                type="text"
                value={formData.address}
                onChange={handleChange}
                placeholder="House no., street, locality / sector"
                className={inputBaseClass('address')}
              />
              {renderError('address')}
            </div>
          )}

          {/* City, State, PIN Code */}
          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-5">
            {isEnabled('city') && (
              <div>
                {renderLabel('city', 'City')}
                <input
                  id="reg-city"
                  name="city"
                  type="text"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="e.g., Hisar"
                  className={inputBaseClass('city')}
                />
                {renderError('city')}
              </div>
            )}

            {isEnabled('state') && (
              <div>
                {renderLabel('state', 'State')}
                <input
                  id="reg-state"
                  name="state"
                  type="text"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="e.g., Haryana"
                  className={inputBaseClass('state')}
                />
                {renderError('state')}
              </div>
            )}

            {isEnabled('pinCode') && (
              <div>
                {renderLabel('pinCode', 'PIN Code')}
                <input
                  id="reg-pinCode"
                  name="pinCode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={formData.pinCode}
                  onChange={handleChange}
                  placeholder="6-digit PIN"
                  className={inputBaseClass('pinCode')}
                />
                {renderError('pinCode')}
              </div>
            )}
          </div>

          {/* Additional Information */}
          {isEnabled('additionalInfo') && (
            <div className="md:col-span-2">
              {renderLabel('additionalInfo', 'Additional Information')}
              <textarea
                id="reg-additionalInfo"
                name="additionalInfo"
                rows={3}
                maxLength={500}
                value={formData.additionalInfo}
                onChange={handleChange}
                placeholder="Any medical notes, running group/school/college name, or message for organizers"
                className={inputBaseClass('additionalInfo')}
              />
              {renderError('additionalInfo')}
            </div>
          )}
        </div>

        {/* Terms & Conditions */}
        <div className="mt-6 pt-5 border-t border-maroon-200/70">
          <label className="flex items-start gap-3 cursor-pointer select-none group">
            <div className="relative mt-0.5">
              <input
                type="checkbox"
                name="termsAccepted"
                checked={formData.termsAccepted}
                onChange={handleChange}
                className="peer sr-only"
              />
              <div className="w-5 h-5 rounded-md border-2 border-maroon-300 bg-white peer-checked:bg-maroon-700 peer-checked:border-maroon-700 flex items-center justify-center transition-colors">
                {formData.termsAccepted && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
              </div>
            </div>
            <span className="text-xs sm:text-sm text-maroon-900 leading-relaxed">
              I confirm that all submitted details are accurate and I accept the{' '}
              <button
                type="button"
                onClick={() => setTermsOpen(true)}
                className="font-bold text-maroon-700 underline decoration-maroon-300 hover:decoration-maroon-700"
              >
                Marathon Terms, Conditions & Health Declaration
              </button>
              .<span className="text-rose-600 ml-1">*</span>
            </span>
          </label>
          {renderError('termsAccepted')}
        </div>

        {/* Safety / Duplicate Note */}
        <div className="mt-4 flex items-center gap-2 text-xs text-maroon-700/75">
          <ShieldAlert className="w-4 h-4 shrink-0 text-maroon-600" />
          <span>
            Each participant registers with their unique mobile number. Please review your details before submitting.
          </span>
        </div>

        {/* Submit Button */}
        <div className="mt-7">
          <motion.button
            whileHover={{ scale: isSubmitting ? 1 : 1.01 }}
            whileTap={{ scale: isSubmitting ? 1 : 0.99 }}
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 px-8 rounded-2xl bg-maroon-700 hover:bg-maroon-800 disabled:bg-maroon-400 text-white font-bold text-base tracking-wide shadow-maroon-md flex items-center justify-center gap-3 transition-colors"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Submitting Your Registration...</span>
              </>
            ) : (
              <>
                <span>Submit Registration</span>
                <Send className="w-4 h-4" />
              </>
            )}
          </motion.button>
        </div>
      </motion.form>

      <TermsModal
        isOpen={termsOpen}
        onClose={() => setTermsOpen(false)}
        termsText={event?.registrationSettings?.termsText}
        eventName={event?.eventName}
      />
    </>
  );
};

export default RegistrationForm;
