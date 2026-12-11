import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Eye,
  FileSpreadsheet,
  Printer,
  Search,
  Trash2,
  X
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import { adminApi } from '../../services/api';
import { useEventData } from '../../hooks/useEventData';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useToast } from '../../hooks/useToast';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import ParticipantModal from '../../components/admin/ParticipantModal';
import { exportParticipantsToCSV, exportParticipantsToExcel } from '../../utils/exportUtils';

// Strictly displays NO participant number, registration number, serial number, or ID column anywhere.
const AdminParticipantsPage = () => {
  const { event } = useEventData();
  const { toast } = useToast();

  usePageMeta('Participant Management — Marathon Admin', 'View, filter, edit, export, and print participants.');

  const [participants, setParticipants] = useState([]);
  const [printParticipants, setPrintParticipants] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [gender, setGender] = useState('');
  const [category, setCategory] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);

  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [modalEditMode, setModalEditMode] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const hasCategories = Array.isArray(event?.categories) && event.categories.length > 0;

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const buildFilterParams = useCallback(
    (extra = {}) => ({
      search: debouncedSearch,
      gender,
      category,
      date: dateFilter,
      sortBy,
      sortOrder,
      page,
      limit,
      ...extra
    }),
    [debouncedSearch, gender, category, dateFilter, sortBy, sortOrder, page, limit]
  );

  const fetchParticipants = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.getParticipants(buildFilterParams());
      setParticipants(data.participants || []);
      setPagination(data.pagination || { total: 0, page: 1, limit: 15, totalPages: 1 });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch participants.');
    } finally {
      setLoading(false);
    }
  }, [buildFilterParams, toast]);

  useEffect(() => {
    fetchParticipants();
  }, [fetchParticipants]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const resetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setGender('');
    setCategory('');
    setDateFilter('');
    setSortBy('createdAt');
    setSortOrder('desc');
    setPage(1);
  };

  const handleExport = async (type) => {
    setExporting(true);
    try {
      const data = await adminApi.getParticipants(buildFilterParams({ all: 'true' }));
      const list = data.participants || [];
      if (list.length === 0) {
        toast.info('No participants match the current filters to export.');
        return;
      }
      if (type === 'csv') {
        exportParticipantsToCSV(list, event?.eventName || 'Marathon', hasCategories);
        toast.success(`Exported ${list.length} records to CSV.`);
      } else if (type === 'excel') {
        exportParticipantsToExcel(list, event?.eventName || 'Marathon', hasCategories);
        toast.success(`Exported ${list.length} records to Excel.`);
      } else if (type === 'print') {
        setPrintParticipants(list);
        setTimeout(() => {
          window.print();
        }, 150);
      }
    } catch (err) {
      toast.error('Export failed. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteParticipant(deleteTarget._id);
      toast.success(`Deleted ${deleteTarget.fullName}'s registration.`);
      setDeleteTarget(null);
      fetchParticipants();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to delete participant.');
    } finally {
      setDeleting(false);
    }
  };

  const openDetails = (p, edit = false) => {
    setSelectedParticipant(p);
    setModalEditMode(edit);
  };

  const renderList = printParticipants.length > 0 ? printParticipants : participants;

  return (
    <AdminLayout
      title="Participant Management"
      subtitle={`${pagination.total} total registered participant${pagination.total === 1 ? '' : 's'}`}
    >
      {/* Print-Only Header */}
      <div className="hidden print-only mb-4">
        <h1 className="text-xl font-bold">
          {event?.eventName || 'MARATHON'} — Registered Participants List
        </h1>
        <p className="text-xs text-gray-600">
          {event?.displayDate} • {event?.displayTime} • {event?.venue} • Total:{' '}
          {renderList.length}
        </p>
      </div>

      {/* Filter & Action Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-maroon-200/80 shadow-maroon-sm mb-6 space-y-4 no-print">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-maroon-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by participant name, mobile, or city..."
              className="w-full rounded-xl border border-maroon-200 bg-blush-50 pl-10 pr-9 py-2.5 text-sm text-maroon-950 focus:outline-none focus:ring-2 focus:ring-maroon-200 focus:border-maroon-600"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-maroon-400 hover:text-maroon-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Export & Print Buttons */}
          <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={exporting}
              onClick={() => handleExport('excel')}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0" />
              <span className="truncate">Excel</span>
            </button>
            <button
              type="button"
              disabled={exporting}
              onClick={() => handleExport('csv')}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2.5 rounded-xl bg-maroon-700 hover:bg-maroon-800 text-white text-xs font-bold transition-colors"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span className="truncate">CSV</span>
            </button>
            <button
              type="button"
              disabled={exporting}
              onClick={() => handleExport('print')}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-2.5 rounded-xl border border-maroon-200 bg-white hover:bg-maroon-50 text-maroon-800 text-xs font-bold transition-colors"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span className="truncate">Print</span>
            </button>
          </div>
        </div>

        {/* Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-maroon-100">
          <select
            value={gender}
            onChange={(e) => {
              setGender(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-maroon-200 bg-white px-3 py-2 text-xs sm:text-sm text-maroon-900"
          >
            <option value="">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by registration date"
            className="rounded-xl border border-maroon-200 bg-white px-3 py-2 text-xs sm:text-sm text-maroon-900"
          />

          {hasCategories && (
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-maroon-200 bg-white px-3 py-2 text-xs sm:text-sm text-maroon-900"
            >
              <option value="">All Categories</option>
              {event.categories.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          )}

          <select
            value={`${sortBy}:${sortOrder}`}
            onChange={(e) => {
              const [f, o] = e.target.value.split(':');
              setSortBy(f);
              setSortOrder(o);
              setPage(1);
            }}
            className="rounded-xl border border-maroon-200 bg-white px-3 py-2 text-xs sm:text-sm text-maroon-900"
          >
            <option value="createdAt:desc">Newest First</option>
            <option value="createdAt:asc">Oldest First</option>
            <option value="fullName:asc">Name (A–Z)</option>
            <option value="fullName:desc">Name (Z–A)</option>
            <option value="city:asc">City (A–Z)</option>
            <option value="age:asc">Age (Low–High)</option>
          </select>

          <button
            type="button"
            onClick={resetFilters}
            className="rounded-xl border border-maroon-200 bg-blush-100 hover:bg-blush-200 px-3 py-2 text-xs font-semibold text-maroon-800 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Table Card (Strictly NO serial number / participant ID column) */}
      <div className="bg-white rounded-3xl border border-maroon-200/80 shadow-maroon-sm overflow-hidden print-table-container">
        {loading ? (
          <TableSkeleton rows={7} />
        ) : participants.length === 0 ? (
          <div className="py-16 px-4 text-center">
            <p className="font-display text-xl font-bold text-maroon-900">
              No Participants Found
            </p>
            <p className="text-sm text-maroon-600 mt-1">
              Try clearing your search or filter criteria, or wait for new registrations.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Card List (Touch-Friendly, Zero Horizontal Scroll) */}
            <div className="md:hidden divide-y divide-maroon-100 no-print">
              {participants.map((p) => (
                <div
                  key={p._id}
                  onClick={() => openDetails(p, false)}
                  className="p-4 active:bg-blush-100 transition-colors space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-bold text-base text-maroon-950 truncate">{p.fullName}</h3>
                      {p.fatherName && (
                        <p className="text-xs text-maroon-600 truncate">S/D/o {p.fatherName}</p>
                      )}
                    </div>
                    <span className="shrink-0 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-maroon-100 text-maroon-800">
                      {p.gender}
                      {p.age ? ` • ${p.age}y` : ''}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-maroon-800">
                    <div>
                      <span className="text-maroon-500 block text-[10px] uppercase">Mobile</span>
                      <span className="font-semibold">{p.mobile}</span>
                    </div>
                    <div>
                      <span className="text-maroon-500 block text-[10px] uppercase">City</span>
                      <span className="font-semibold">{p.city || '—'}</span>
                    </div>
                    {hasCategories && p.category && (
                      <div className="col-span-2">
                        <span className="text-maroon-500 block text-[10px] uppercase">Category</span>
                        <span className="font-semibold">{p.category}</span>
                      </div>
                    )}
                  </div>

                  <div
                    className="flex items-center justify-between pt-2 border-t border-maroon-50"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="text-[11px] text-maroon-500">
                      {new Date(p.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openDetails(p, false)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blush-100 text-maroon-800 text-xs font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                      <button
                        type="button"
                        onClick={() => openDetails(p, true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-maroon-100 text-maroon-800 text-xs font-semibold"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        aria-label="Delete participant"
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop & Print Table */}
            <div className="hidden md:block print:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-blush-200/80 border-b border-maroon-200 text-[11px] font-bold uppercase tracking-wider text-maroon-800">
                    <th className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleSort('fullName')}
                        className="inline-flex items-center gap-1 hover:text-maroon-950"
                      >
                        <span>Full Name</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-4">Father&apos;s Name</th>
                    <th className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleSort('gender')}
                        className="inline-flex items-center gap-1 hover:text-maroon-950"
                      >
                        <span>Gender / Age</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-4">Mobile</th>
                    <th className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleSort('city')}
                        className="inline-flex items-center gap-1 hover:text-maroon-950"
                      >
                        <span>City</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    {hasCategories && <th className="py-3.5 px-4">Category</th>}
                    <th className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleSort('createdAt')}
                        className="inline-flex items-center gap-1 hover:text-maroon-950"
                      >
                        <span>Registered</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-4 text-right no-print">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-maroon-100 text-sm">
                  {participants.map((p) => (
                    <tr
                      key={p._id}
                      onClick={() => openDetails(p, false)}
                      className="hover:bg-blush-100/80 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4 font-bold text-maroon-950 whitespace-nowrap">
                        {p.fullName}
                      </td>
                      <td className="py-3.5 px-4 text-maroon-800 whitespace-nowrap">
                        {p.fatherName || '—'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-maroon-100 text-maroon-800">
                          {p.gender}
                          {p.age ? ` • ${p.age}y` : ''}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-maroon-900 whitespace-nowrap">
                        {p.mobile}
                      </td>
                      <td className="py-3.5 px-4 text-maroon-800 whitespace-nowrap">
                        {p.city || '—'}
                      </td>
                      {hasCategories && (
                        <td className="py-3.5 px-4 text-maroon-800 whitespace-nowrap">
                          {p.category || '—'}
                        </td>
                      )}
                      <td className="py-3.5 px-4 text-xs text-maroon-600 whitespace-nowrap">
                        {new Date(p.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </td>
                      <td
                        className="py-3.5 px-4 text-right whitespace-nowrap no-print"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDetails(p, false)}
                            title="View details"
                            className="p-2 rounded-lg text-maroon-700 hover:bg-maroon-100 transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openDetails(p, true)}
                            title="Edit participant"
                            className="p-2 rounded-lg text-maroon-700 hover:bg-maroon-100 transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(p)}
                            title="Delete participant"
                            className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="px-4 sm:px-6 py-4 bg-blush-50 border-t border-maroon-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm no-print">
              <div className="flex items-center gap-3 text-maroon-700">
                <span>
                  Page <strong>{pagination.page}</strong> of <strong>{pagination.totalPages}</strong> ({pagination.total} total)
                </span>
                <select
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                  }}
                  aria-label="Rows per page"
                  className="rounded-lg border border-maroon-200 bg-white px-2 py-1 text-xs"
                >
                  {[10, 15, 25, 50].map((size) => (
                    <option key={size} value={size}>
                      {size} / page
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-maroon-200 bg-white text-maroon-800 font-semibold disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-maroon-200 bg-white text-maroon-800 font-semibold disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* View / Edit Modal */}
      <ParticipantModal
        participant={selectedParticipant}
        initialEditMode={modalEditMode}
        event={event}
        onClose={() => setSelectedParticipant(null)}
        onSaved={(updated) => {
          setSelectedParticipant(updated);
          fetchParticipants();
        }}
      />

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          onClick={() => setDeleteTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-maroon-950/65 backdrop-blur-sm p-4 no-print"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-md w-full border border-maroon-200 shadow-2xl"
          >
            <h3 className="font-display text-xl font-bold text-maroon-950">
              Confirm Participant Deletion
            </h3>
            <p className="text-sm text-maroon-700 mt-2 leading-relaxed">
              Are you sure you want to permanently remove{' '}
              <strong className="text-maroon-950">{deleteTarget.fullName}</strong> (
              {deleteTarget.mobile}) from the registration records? This action cannot be undone.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-maroon-200 text-maroon-800 text-sm font-semibold hover:bg-maroon-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete Record'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminParticipantsPage;
