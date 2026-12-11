import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Image as ImageIcon,
  Loader2,
  Plus,
  Save,
  Sliders,
  Trash2,
  Upload
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminApi, resolveAssetUrl } from '../../services/api';
import { useEventData } from '../../hooks/useEventData';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useToast } from '../../hooks/useToast';
import fallbackPoster from '../../assets/official-poster.jpg';

const toLocalDatetimeInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const fieldKeys = [
  { key: 'fullName', defaultLabel: 'Full Name', locked: true },
  { key: 'fatherName', defaultLabel: "Father's Name" },
  { key: 'dateOfBirth', defaultLabel: 'Date of Birth' },
  { key: 'gender', defaultLabel: 'Gender', locked: true },
  { key: 'mobile', defaultLabel: 'Mobile Number', locked: true },
  { key: 'email', defaultLabel: 'Email Address' },
  { key: 'address', defaultLabel: 'Full Address' },
  { key: 'city', defaultLabel: 'City' },
  { key: 'state', defaultLabel: 'State' },
  { key: 'pinCode', defaultLabel: 'PIN Code' },
  { key: 'category', defaultLabel: 'Marathon Category' },
  { key: 'emergencyContact', defaultLabel: 'Emergency Contact Number' },
  { key: 'additionalInfo', defaultLabel: 'Additional Information' }
];

const AdminEventsPage = () => {
  const { event, setEvent, refreshEvent } = useEventData();
  const { toast } = useToast();

  usePageMeta('Event Management — Marathon Admin', 'Configure event details, categories, poster, and form fields.');

  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState('');

  useEffect(() => {
    if (event) {
      setForm({
        eventName: event.eventName || 'MARATHON',
        collaborators: {
          introLabel: event.collaborators?.introLabel || 'COLLABORATING TO BRING YOU',
          primaryName: event.collaborators?.primaryName || 'weserveas.oneee',
          primaryTagline: event.collaborators?.primaryTagline || 'for you. for all of us.',
          secondaryName: event.collaborators?.secondaryName || 'Hopesforall',
          secondaryTagline: event.collaborators?.secondaryTagline || 'together for a better tomorrow'
        },
        tagline: event.tagline || '',
        bottomBannerText: event.bottomBannerText || '',
        description: event.description || '',
        purpose: event.purpose || '',
        eventDate: toLocalDatetimeInput(event.eventDate),
        displayDate: event.displayDate || '',
        displayTime: event.displayTime || '',
        venue: event.venue || '',
        startingPoint: event.startingPoint || '',
        endingPoint: event.endingPoint || '',
        city: event.city || '',
        status: event.status || 'Registration Open',
        posterImage: event.posterImage || '',
        bannerImage: event.bannerImage || '',
        whatsappNumber: event.whatsappNumber || '',
        contactEmail: event.contactEmail || '',
        highlights: event.highlights || [],
        esteemedGuests: event.esteemedGuests || [],
        categories: event.categories || [],
        registrationSettings: {
          allowDuplicateMobile: Boolean(event.registrationSettings?.allowDuplicateMobile),
          termsText: event.registrationSettings?.termsText || '',
          fields: { ...(event.registrationSettings?.fields || {}) }
        }
      });
    }
  }, [event]);

  if (!form) {
    return (
      <AdminLayout title="Event Management" subtitle="Loading event configuration...">
        <div className="p-12 text-center text-maroon-600">Loading event settings...</div>
      </AdminLayout>
    );
  }

  const handleFieldChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCollabChange = (name, value) => {
    setForm((prev) => ({
      ...prev,
      collaborators: { ...prev.collaborators, [name]: value }
    }));
  };

  const handleRegFieldChange = (fieldKey, prop, value) => {
    setForm((prev) => {
      const current = prev.registrationSettings.fields[fieldKey] || {
        enabled: true,
        required: true,
        label: fieldKey
      };
      return {
        ...prev,
        registrationSettings: {
          ...prev.registrationSettings,
          fields: {
            ...prev.registrationSettings.fields,
            [fieldKey]: {
              ...current,
              [prop]: value
            }
          }
        }
      };
    });
  };

  const handleImageUpload = async (e, targetField) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(targetField);
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('targetField', targetField);
      const res = await adminApi.uploadEventImage(fd);
      handleFieldChange(targetField, res.imageUrl);
      await refreshEvent();
      toast.success('Image uploaded and applied!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Image upload failed.');
    } finally {
      setUploadingField('');
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        eventDate: form.eventDate ? new Date(form.eventDate).toISOString() : undefined,
        categories: form.categories.filter((c) => c.name?.trim()),
        highlights: form.highlights.filter((h) => h.title?.trim()),
        esteemedGuests: form.esteemedGuests.filter((g) => g.name?.trim())
      };
      const res = await adminApi.updateEvent(payload);
      setEvent(res.event);
      toast.success('Event configuration saved and published to the public website!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update event settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Event Management"
      subtitle="Changes saved here reflect dynamically on the public marathon website"
    >
      <form onSubmit={handleSave} className="space-y-6 pb-10">
        {/* Sticky Save Header */}
        <div className="bg-white rounded-2xl p-4 border border-maroon-200 shadow-maroon-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-maroon-700" />
            <span className="text-sm font-semibold text-maroon-900">
              Event Status & Live Configuration
            </span>
          </div>
          <div className="flex flex-col sm:flex-row w-full sm:w-auto items-stretch sm:items-center gap-2.5 sm:gap-3">
            <select
              value={form.status}
              onChange={(e) => handleFieldChange('status', e.target.value)}
              className="rounded-xl border border-maroon-200 bg-blush-50 px-3.5 py-2.5 text-sm font-bold text-maroon-900"
            >
              <option value="Upcoming">Upcoming</option>
              <option value="Registration Open">Registration Open</option>
              <option value="Registration Closed">Registration Closed</option>
              <option value="Completed">Completed</option>
            </select>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-maroon-700 hover:bg-maroon-800 text-white text-sm font-bold shadow-maroon-sm"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save & Publish</span>
            </button>
          </div>
        </div>

        {/* Core Event Details */}
        <div className="bg-white rounded-3xl p-6 border border-maroon-200/80 shadow-maroon-sm space-y-5">
          <h2 className="font-display text-xl font-bold text-maroon-950">
            Event Branding, Date & Venue
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-maroon-800 mb-1">Event Name</label>
              <input
                value={form.eventName}
                onChange={(e) => handleFieldChange('eventName', e.target.value)}
                required
                className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-maroon-800 mb-1">Tagline / Slogan</label>
              <input
                value={form.tagline}
                onChange={(e) => handleFieldChange('tagline', e.target.value)}
                className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-maroon-800 mb-1">
                Countdown Target Date & Time
              </label>
              <input
                type="datetime-local"
                value={form.eventDate}
                onChange={(e) => handleFieldChange('eventDate', e.target.value)}
                className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-maroon-800 mb-1">
                  Display Date (Badge)
                </label>
                <input
                  value={form.displayDate}
                  onChange={(e) => handleFieldChange('displayDate', e.target.value)}
                  placeholder="20 DEC"
                  className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-maroon-800 mb-1">
                  Display Time (Badge)
                </label>
                <input
                  value={form.displayTime}
                  onChange={(e) => handleFieldChange('displayTime', e.target.value)}
                  placeholder="5:30 AM"
                  className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-maroon-800 mb-1">Starting Point</label>
              <input
                value={form.startingPoint}
                onChange={(e) => handleFieldChange('startingPoint', e.target.value)}
                className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-maroon-800 mb-1">Finish Venue</label>
              <input
                value={form.endingPoint}
                onChange={(e) => handleFieldChange('endingPoint', e.target.value)}
                className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-maroon-800 mb-1">
                Full Venue / Route Line
              </label>
              <input
                value={form.venue}
                onChange={(e) => handleFieldChange('venue', e.target.value)}
                className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-maroon-800 mb-1">
                Event Description
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => handleFieldChange('description', e.target.value)}
                className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-maroon-800 mb-1">
                Purpose & Objectives
              </label>
              <textarea
                rows={2}
                value={form.purpose}
                onChange={(e) => handleFieldChange('purpose', e.target.value)}
                className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-maroon-800 mb-1">
                WhatsApp Support Number (Optional — shown on site only if filled)
              </label>
              <input
                value={form.whatsappNumber}
                onChange={(e) => handleFieldChange('whatsappNumber', e.target.value)}
                placeholder="e.g., 919876543210"
                className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-maroon-800 mb-1">
                Support Email (Optional)
              </label>
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) => handleFieldChange('contactEmail', e.target.value)}
                placeholder="contact@example.org"
                className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Collaborators */}
          <div className="pt-4 border-t border-maroon-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-maroon-800 mb-1">
                Primary Organization
              </label>
              <input
                value={form.collaborators.primaryName}
                onChange={(e) => handleCollabChange('primaryName', e.target.value)}
                className="w-full rounded-xl border border-maroon-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-maroon-800 mb-1">
                Collaborating Organization
              </label>
              <input
                value={form.collaborators.secondaryName}
                onChange={(e) => handleCollabChange('secondaryName', e.target.value)}
                className="w-full rounded-xl border border-maroon-200 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Poster & Banner Images */}
        <div className="bg-white rounded-3xl p-6 border border-maroon-200/80 shadow-maroon-sm space-y-4">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-maroon-700" />
            <h2 className="font-display text-xl font-bold text-maroon-950">
              Event Poster & Banner Media
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-maroon-800">
                Official Event Poster
              </label>
              <div className="flex items-center gap-3">
                <input
                  value={form.posterImage}
                  onChange={(e) => handleFieldChange('posterImage', e.target.value)}
                  placeholder="/uploads/official-poster.jpg"
                  className="flex-1 rounded-xl border border-maroon-200 px-3.5 py-2 text-sm"
                />
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-maroon-100 hover:bg-maroon-200 text-maroon-800 text-xs font-bold">
                  {uploadingField === 'posterImage' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload(e, 'posterImage')}
                  />
                </label>
              </div>
              <img
                src={form.posterImage ? resolveAssetUrl(form.posterImage) : fallbackPoster}
                onError={(e) => {
                  e.currentTarget.src = fallbackPoster;
                }}
                alt="Event poster preview"
                className="h-44 rounded-2xl border border-maroon-200 object-contain bg-blush-100 p-2"
              />
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-semibold text-maroon-800">
                Optional Hero Background Banner
              </label>
              <div className="flex items-center gap-3">
                <input
                  value={form.bannerImage}
                  onChange={(e) => handleFieldChange('bannerImage', e.target.value)}
                  placeholder="Optional image URL or upload"
                  className="flex-1 rounded-xl border border-maroon-200 px-3.5 py-2 text-sm"
                />
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-maroon-100 hover:bg-maroon-200 text-maroon-800 text-xs font-bold">
                  {uploadingField === 'bannerImage' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload(e, 'bannerImage')}
                  />
                </label>
              </div>
              {form.bannerImage ? (
                <img
                  src={resolveAssetUrl(form.bannerImage)}
                  alt="Hero banner preview"
                  className="h-44 w-full rounded-2xl border border-maroon-200 object-cover"
                />
              ) : (
                <div className="h-44 rounded-2xl border border-dashed border-maroon-200 bg-blush-50 flex items-center justify-center text-xs text-maroon-500">
                  Using official poster ribbon artwork by default
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Marathon Categories */}
        <div className="bg-white rounded-3xl p-6 border border-maroon-200/80 shadow-maroon-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-maroon-950">
                Marathon Categories
              </h2>
              <p className="text-xs text-maroon-600">
                Leave empty if there are no distance categories (matches the official poster). Add
                categories here to enable category selection on the public form.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                handleFieldChange('categories', [
                  ...form.categories,
                  { name: '', distance: '', description: '' }
                ])
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-maroon-100 hover:bg-maroon-200 text-maroon-800 text-xs font-bold"
            >
              <Plus className="w-4 h-4" />
              <span>Add Category</span>
            </button>
          </div>

          {form.categories.length === 0 ? (
            <p className="text-xs text-maroon-500 italic py-3">
              No distance categories configured — category selector is hidden on the registration form.
            </p>
          ) : (
            <div className="space-y-3">
              {form.categories.map((cat, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-3 rounded-2xl bg-blush-50 border border-maroon-100"
                >
                  <input
                    value={cat.name}
                    onChange={(e) => {
                      const next = [...form.categories];
                      next[idx] = { ...next[idx], name: e.target.value };
                      handleFieldChange('categories', next);
                    }}
                    placeholder="Category Name (e.g., 5K Fun Run)"
                    className="sm:col-span-4 rounded-xl border border-maroon-200 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    value={cat.distance}
                    onChange={(e) => {
                      const next = [...form.categories];
                      next[idx] = { ...next[idx], distance: e.target.value };
                      handleFieldChange('categories', next);
                    }}
                    placeholder="Distance (e.g., 5 KM)"
                    className="sm:col-span-3 rounded-xl border border-maroon-200 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    value={cat.description}
                    onChange={(e) => {
                      const next = [...form.categories];
                      next[idx] = { ...next[idx], description: e.target.value };
                      handleFieldChange('categories', next);
                    }}
                    placeholder="Short description"
                    className="sm:col-span-4 rounded-xl border border-maroon-200 bg-white px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handleFieldChange(
                        'categories',
                        form.categories.filter((_, i) => i !== idx)
                      )
                    }
                    className="sm:col-span-1 p-2 rounded-xl text-rose-600 hover:bg-rose-50 justify-self-end"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Highlights & Guests */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Highlights */}
          <div className="bg-white rounded-3xl p-6 border border-maroon-200/80 shadow-maroon-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-maroon-950">What to Expect</h2>
              <button
                type="button"
                onClick={() =>
                  handleFieldChange('highlights', [
                    ...form.highlights,
                    { title: '', description: '', icon: 'award' }
                  ])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-maroon-100 text-maroon-800 text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            <div className="space-y-3">
              {form.highlights.map((h, idx) => (
                <div key={idx} className="p-3 rounded-2xl bg-blush-50 border border-maroon-100 space-y-2">
                  <div className="flex gap-2">
                    <input
                      value={h.title}
                      onChange={(e) => {
                        const next = [...form.highlights];
                        next[idx] = { ...next[idx], title: e.target.value };
                        handleFieldChange('highlights', next);
                      }}
                      placeholder="Highlight title"
                      className="flex-1 rounded-xl border border-maroon-200 bg-white px-3 py-1.5 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleFieldChange(
                          'highlights',
                          form.highlights.filter((_, i) => i !== idx)
                        )
                      }
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <input
                    value={h.description}
                    onChange={(e) => {
                      const next = [...form.highlights];
                      next[idx] = { ...next[idx], description: e.target.value };
                      handleFieldChange('highlights', next);
                    }}
                    placeholder="Short description"
                    className="w-full rounded-xl border border-maroon-200 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Esteemed Guests */}
          <div className="bg-white rounded-3xl p-6 border border-maroon-200/80 shadow-maroon-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-maroon-950">Our Esteemed Guests</h2>
              <button
                type="button"
                onClick={() =>
                  handleFieldChange('esteemedGuests', [
                    ...form.esteemedGuests,
                    { name: '', designation: '' }
                  ])
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-maroon-100 text-maroon-800 text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            <div className="space-y-3">
              {form.esteemedGuests.map((g, idx) => (
                <div key={idx} className="flex items-center gap-2 p-3 rounded-2xl bg-blush-50 border border-maroon-100">
                  <input
                    value={g.name}
                    onChange={(e) => {
                      const next = [...form.esteemedGuests];
                      next[idx] = { ...next[idx], name: e.target.value };
                      handleFieldChange('esteemedGuests', next);
                    }}
                    placeholder="Guest Name"
                    className="flex-1 rounded-xl border border-maroon-200 bg-white px-3 py-1.5 text-sm"
                  />
                  <input
                    value={g.designation}
                    onChange={(e) => {
                      const next = [...form.esteemedGuests];
                      next[idx] = { ...next[idx], designation: e.target.value };
                      handleFieldChange('esteemedGuests', next);
                    }}
                    placeholder="Designation"
                    className="flex-1 rounded-xl border border-maroon-200 bg-white px-3 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handleFieldChange(
                        'esteemedGuests',
                        form.esteemedGuests.filter((_, i) => i !== idx)
                      )
                    }
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Configurable Registration Form Fields */}
        <div className="bg-white rounded-3xl p-6 border border-maroon-200/80 shadow-maroon-sm space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-maroon-700" />
            <h2 className="font-display text-xl font-bold text-maroon-950">
              Registration Form Fields Configuration
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-maroon-100 text-xs uppercase text-maroon-600">
                  <th className="py-2.5 px-3">Field Label</th>
                  <th className="py-2.5 px-3 text-center">Visible on Form</th>
                  <th className="py-2.5 px-3 text-center">Required</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-maroon-50">
                {fieldKeys.map(({ key, defaultLabel, locked }) => {
                  const cfg = form.registrationSettings.fields[key] || {
                    enabled: true,
                    required: true,
                    label: defaultLabel
                  };
                  return (
                    <tr key={key}>
                      <td className="py-2.5 px-3">
                        <input
                          value={cfg.label ?? defaultLabel}
                          onChange={(e) => handleRegFieldChange(key, 'label', e.target.value)}
                          className="w-full max-w-xs rounded-lg border border-maroon-200 px-3 py-1.5 text-sm"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <input
                          type="checkbox"
                          disabled={locked}
                          checked={locked ? true : cfg.enabled !== false}
                          onChange={(e) => handleRegFieldChange(key, 'enabled', e.target.checked)}
                          className="w-4 h-4 accent-maroon-700"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <input
                          type="checkbox"
                          disabled={locked || cfg.enabled === false}
                          checked={locked ? true : cfg.required !== false}
                          onChange={(e) => handleRegFieldChange(key, 'required', e.target.checked)}
                          className="w-4 h-4 accent-maroon-700"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="pt-4 border-t border-maroon-100 space-y-4">
            <label className="flex items-center gap-2.5 text-sm font-medium text-maroon-900 cursor-pointer">
              <input
                type="checkbox"
                checked={form.registrationSettings.allowDuplicateMobile}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    registrationSettings: {
                      ...prev.registrationSettings,
                      allowDuplicateMobile: e.target.checked
                    }
                  }))
                }
                className="w-4 h-4 accent-maroon-700"
              />
              <span>Allow multiple registrations with the same mobile number (e.g., family signups)</span>
            </label>

            <div>
              <label className="block text-xs font-semibold text-maroon-800 mb-1">
                Terms & Health Declaration Text
              </label>
              <textarea
                rows={3}
                value={form.registrationSettings.termsText}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    registrationSettings: {
                      ...prev.registrationSettings,
                      termsText: e.target.value
                    }
                  }))
                }
                className="w-full rounded-xl border border-maroon-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>
      </form>
    </AdminLayout>
  );
};

export default AdminEventsPage;
