import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Edit3, Loader2, Mail, MapPin, Phone, Save, User, X } from 'lucide-react';
import { adminApi } from '../../services/api';
import { useToast } from '../../hooks/useToast';

const formatDateInput = (val) => {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
};

// Strictly displays NO participant number, registration number, serial number, or internal ID.
const ParticipantModal = ({ participant, initialEditMode = false, event, onClose, onSaved }) => {
  const { toast } = useToast();
  const [editMode, setEditMode] = useState(initialEditMode);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});

  const hasCategories = Array.isArray(event?.categories) && event.categories.length > 0;

  useEffect(() => {
    if (participant) {
      setForm({
        fullName: participant.fullName || '',
        fatherName: participant.fatherName || '',
        dateOfBirth: formatDateInput(participant.dateOfBirth),
        age: participant.age ?? '',
        gender: participant.gender || 'Male',
        mobile: participant.mobile || '',
        email: participant.email || '',
        address: participant.address || '',
        city: participant.city || '',
        state: participant.state || '',
        pinCode: participant.pinCode || '',
        category: participant.category || '',
        emergencyContact: participant.emergencyContact || '',
        additionalInfo: participant.additionalInfo || ''
      });
      setEditMode(initialEditMode);
    }
  }, [participant, initialEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminApi.updateParticipant(participant._id, {
        ...form,
        termsAccepted: true
      });
      toast.success('Participant details updated successfully.');
      onSaved(res.participant);
      setEditMode(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update participant.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {participant && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-maroon-950/65 p-0 sm:p-4 no-print"
        >
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl border border-maroon-200"
          >
            {/* Header */}
            <div className="px-6 py-5 bg-maroon-900 text-white flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-bold truncate">
                    {editMode ? 'Edit Participant Information' : participant.fullName}
                  </h3>
                  <p className="text-xs text-blush-200">
                    Registered on{' '}
                    {new Date(participant.createdAt).toLocaleString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!editMode && (
                  <button
                    type="button"
                    onClick={() => setEditMode(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1">
              {editMode ? (
                <form id="edit-participant-form" onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-maroon-800 mb-1">Full Name *</label>
                    <input
                      name="fullName"
                      value={form.fullName}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-maroon-800 mb-1">Father&apos;s Name</label>
                    <input
                      name="fatherName"
                      value={form.fatherName}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-maroon-800 mb-1">Date of Birth</label>
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={form.dateOfBirth}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-maroon-800 mb-1">Gender *</label>
                    <select
                      name="gender"
                      value={form.gender}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-maroon-800 mb-1">Mobile Number *</label>
                    <input
                      name="mobile"
                      value={form.mobile}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-maroon-800 mb-1">Email</label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-maroon-800 mb-1">Emergency Contact</label>
                    <input
                      name="emergencyContact"
                      value={form.emergencyContact}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  {(hasCategories || form.category) && (
                    <div>
                      <label className="block text-xs font-semibold text-maroon-800 mb-1">Category</label>
                      {hasCategories ? (
                        <select
                          name="category"
                          value={form.category}
                          onChange={handleChange}
                          className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
                        >
                          <option value="">None</option>
                          {event.categories.map((c) => (
                            <option key={c.name} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          name="category"
                          value={form.category}
                          onChange={handleChange}
                          className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
                        />
                      )}
                    </div>
                  )}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-maroon-800 mb-1">Address</label>
                    <input
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-maroon-800 mb-1">City</label>
                    <input
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-maroon-800 mb-1">State</label>
                      <input
                        name="state"
                        value={form.state}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-maroon-800 mb-1">PIN Code</label>
                      <input
                        name="pinCode"
                        value={form.pinCode}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-maroon-800 mb-1">Additional Information</label>
                    <textarea
                      name="additionalInfo"
                      rows={2}
                      value={form.additionalInfo}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </form>
              ) : (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div className="p-3.5 rounded-2xl bg-blush-100 border border-maroon-100">
                      <span className="text-xs text-maroon-500 block">Full Name</span>
                      <span className="font-bold text-maroon-950">{participant.fullName}</span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-blush-100 border border-maroon-100">
                      <span className="text-xs text-maroon-500 block">Father&apos;s Name</span>
                      <span className="font-bold text-maroon-950">{participant.fatherName || '—'}</span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-blush-100 border border-maroon-100">
                      <span className="text-xs text-maroon-500 block">Gender & Age</span>
                      <span className="font-bold text-maroon-950">
                        {participant.gender}
                        {participant.age ? ` • ${participant.age} yrs` : ''}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-blush-100 border border-maroon-100">
                      <span className="text-xs text-maroon-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Date of Birth
                      </span>
                      <span className="font-bold text-maroon-950">
                        {participant.dateOfBirth
                          ? new Date(participant.dateOfBirth).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric'
                            })
                          : '—'}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-blush-100 border border-maroon-100">
                      <span className="text-xs text-maroon-500 flex items-center gap-1">
                        <Phone className="w-3 h-3" /> Mobile Number
                      </span>
                      <span className="font-bold text-maroon-950">{participant.mobile}</span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-blush-100 border border-maroon-100">
                      <span className="text-xs text-maroon-500 flex items-center gap-1">
                        <Mail className="w-3 h-3" /> Email Address
                      </span>
                      <span className="font-bold text-maroon-950 break-all">
                        {participant.email || '—'}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-blush-100 border border-maroon-100">
                      <span className="text-xs text-maroon-500 block">Emergency Contact</span>
                      <span className="font-bold text-maroon-950">
                        {participant.emergencyContact || '—'}
                      </span>
                    </div>
                    {participant.category && (
                      <div className="p-3.5 rounded-2xl bg-blush-100 border border-maroon-100">
                        <span className="text-xs text-maroon-500 block">Marathon Category</span>
                        <span className="font-bold text-maroon-950">{participant.category}</span>
                      </div>
                    )}
                    <div className="sm:col-span-2 p-3.5 rounded-2xl bg-blush-100 border border-maroon-100">
                      <span className="text-xs text-maroon-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> Address
                      </span>
                      <span className="font-bold text-maroon-950">
                        {[
                          participant.address,
                          participant.city,
                          participant.state,
                          participant.pinCode
                        ]
                          .filter(Boolean)
                          .join(', ') || '—'}
                      </span>
                    </div>
                    {participant.additionalInfo && (
                      <div className="sm:col-span-2 p-3.5 rounded-2xl bg-blush-100 border border-maroon-100">
                        <span className="text-xs text-maroon-500 block">Additional Information</span>
                        <span className="font-medium text-maroon-900">
                          {participant.additionalInfo}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-blush-100 border-t border-maroon-100 flex items-center justify-end gap-3">
              {editMode ? (
                <>
                  <button
                    type="button"
                    onClick={() => setEditMode(false)}
                    className="px-4 py-2 rounded-xl border border-maroon-200 bg-white text-maroon-800 text-sm font-semibold hover:bg-maroon-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    form="edit-participant-form"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-maroon-700 hover:bg-maroon-800 text-white text-sm font-semibold"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>Save Changes</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 rounded-xl bg-maroon-700 text-white text-sm font-semibold hover:bg-maroon-800"
                >
                  Close
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ParticipantModal;
