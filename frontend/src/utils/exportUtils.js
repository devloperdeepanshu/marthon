import * as XLSX from 'xlsx';

const formatDate = (val) => {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

const formatDateTime = (val) => {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Strictly excludes any serial number, participant number, or ID column.
const mapParticipantsForExport = (participants = [], hasCategories = false) => {
  return participants.map((p) => {
    const row = {
      'Full Name': p.fullName || '',
      "Father's Name": p.fatherName || '',
      'Date of Birth': formatDate(p.dateOfBirth),
      Age: p.age ?? '',
      Gender: p.gender || '',
      'Mobile Number': p.mobile || '',
      Email: p.email || '',
      Address: p.address || '',
      City: p.city || '',
      State: p.state || '',
      'PIN Code': p.pinCode || ''
    };
    if (hasCategories || p.category) {
      row['Marathon Category'] = p.category || '';
    }
    row['Emergency Contact'] = p.emergencyContact || '';
    row['Additional Info'] = p.additionalInfo || '';
    row['Submitted At'] = formatDateTime(p.createdAt);
    return row;
  });
};

export const exportParticipantsToCSV = (participants, eventName = 'Marathon', hasCategories = false) => {
  const rows = mapParticipantsForExport(participants, hasCategories);
  if (rows.length === 0) return;

  const headers = Object.keys(rows[0]);
  const escapeCsv = (value) => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvLines = [
    headers.map(escapeCsv).join(','),
    ...rows.map((row) => headers.map((h) => escapeCsv(row[h])).join(','))
  ];

  const blob = new Blob(['\uFEFF' + csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = eventName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.href = url;
  link.setAttribute('download', `${slug}-participants-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportParticipantsToExcel = (participants, eventName = 'Marathon', hasCategories = false) => {
  const rows = mapParticipantsForExport(participants, hasCategories);
  if (rows.length === 0) return;

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const headers = Object.keys(rows[0]);
  worksheet['!cols'] = headers.map((header) => {
    const maxLen = Math.max(
      header.length,
      ...rows.map((r) => String(r[header] || '').length)
    );
    return { wch: Math.min(Math.max(maxLen + 3, 14), 36) };
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Participants');
  const slug = eventName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  XLSX.writeFile(
    workbook,
    `${slug}-participants-${new Date().toISOString().slice(0, 10)}.xlsx`
  );
};
