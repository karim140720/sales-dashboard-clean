// src/utils/visitValidation.js

// دالة تطبيع الاسم
export function normalizeName(str) {
  return (str || '').toString().trim().replace(/\s+/g, ' ').toLowerCase();
}

// تحقق بسيط: هل يوجد زيارة بنفس الاسم اليوم في Visits؟
export async function hasVisitToday(customerName, googleSheets) {
  const spreadsheetId = '1c0-6pkvhvFntApsvgjCrLJrs0oU9e-L1wjfpsG80Ftk';
  const records = await googleSheets.getSheetData(spreadsheetId, 'Visits');
  const todayStr = new Date().toISOString().slice(0, 10);
  const inputName = normalizeName(customerName);
  return (records || []).some(row => {
    const recordDate = (row['timestamp'] || '').slice(0, 10);
    const visitName = normalizeName(row['Customer'] || row['Customer Name'] || '');
    return recordDate === todayStr && visitName === inputName;
  });
}
