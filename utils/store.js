const RECORDS_KEY = 'QING_LEDGER_RECORDS';
const BUDGET_KEY = 'QING_LEDGER_BUDGET';
const PROFILE_KEY = 'QING_LEDGER_PROFILE';

const expenseCategories = [
  { name: '餐饮', icon: '🍜', color: '#f97316', bgColor: 'rgba(249, 115, 22, 0.10)' },
  { name: '交通', icon: '🚕', color: '#3b82f6', bgColor: 'rgba(59, 130, 246, 0.10)' },
  { name: '购物', icon: '🛍️', color: '#ec4899', bgColor: 'rgba(236, 72, 153, 0.10)' },
  { name: '居家', icon: '🏠', color: '#14b8a6', bgColor: 'rgba(20, 184, 166, 0.10)' },
  { name: '娱乐', icon: '🎮', color: '#8b5cf6', bgColor: 'rgba(139, 92, 246, 0.10)' },
  { name: '医疗', icon: '💊', color: '#ef4444', bgColor: 'rgba(239, 68, 68, 0.10)' },
  { name: '教育', icon: '📚', color: '#6366f1', bgColor: 'rgba(99, 102, 241, 0.10)' },
  { name: '其他', icon: '✨', color: '#64748b', bgColor: 'rgba(100, 116, 139, 0.10)' },
];

const incomeCategories = [
  { name: '工资', icon: '💼', color: '#16a34a', bgColor: 'rgba(22, 163, 74, 0.10)' },
  { name: '奖金', icon: '🎁', color: '#22c55e', bgColor: 'rgba(34, 197, 94, 0.10)' },
  { name: '理财', icon: '📈', color: '#0ea5e9', bgColor: 'rgba(14, 165, 233, 0.10)' },
  { name: '兼职', icon: '🧰', color: '#84cc16', bgColor: 'rgba(132, 204, 22, 0.10)' },
  { name: '其他', icon: '✨', color: '#64748b', bgColor: 'rgba(100, 116, 139, 0.10)' },
];

function pad(value) {
  return value < 10 ? `0${value}` : `${value}`;
}

function formatDate(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function getMonthKey(dateText = formatDate()) {
  return dateText.slice(0, 7);
}

function parseNumber(value) {
  const numberValue = Number(value);
  if (Number.isNaN(numberValue)) {
    return 0;
  }
  return Math.round(numberValue * 100) / 100;
}

function getRecords() {
  return wx.getStorageSync(RECORDS_KEY) || [];
}

function saveRecords(records) {
  wx.setStorageSync(RECORDS_KEY, records);
}

function addRecord(record) {
  const records = getRecords();
  const normalized = {
    id: `${Date.now()}_${Math.random().toString(16).slice(2)}`,
    type: record.type || 'expense',
    category: record.category || '其他',
    amount: parseNumber(record.amount),
    note: record.note || '',
    date: record.date || formatDate(),
    createdAt: Date.now(),
  };
  saveRecords([normalized, ...records]);
  return normalized;
}

function deleteRecord(id) {
  const nextRecords = getRecords().filter((record) => record.id !== id);
  saveRecords(nextRecords);
  return nextRecords;
}

function clearRecords() {
  saveRecords([]);
}

function getBudget() {
  return parseNumber(wx.getStorageSync(BUDGET_KEY) || 3000);
}

function saveBudget(value) {
  wx.setStorageSync(BUDGET_KEY, parseNumber(value));
}

function getProfile() {
  return wx.getStorageSync(PROFILE_KEY) || {
    nickname: '微信用户',
    currency: '¥',
  };
}

function saveProfile(profile) {
  wx.setStorageSync(PROFILE_KEY, {
    ...getProfile(),
    ...profile,
  });
}

function sumByType(records, type) {
  return records
    .filter((record) => record.type === type)
    .reduce((total, record) => total + parseNumber(record.amount), 0);
}

function getMonthlyRecords(monthKey = getMonthKey()) {
  return getRecords().filter((record) => getMonthKey(record.date) === monthKey);
}

function getMonthlySummary(monthKey = getMonthKey()) {
  const records = getMonthlyRecords(monthKey);
  const income = sumByType(records, 'income');
  const expense = sumByType(records, 'expense');
  const budget = getBudget();
  const balance = income - expense;
  const budgetUsed = budget > 0 ? Math.min(100, Math.round((expense / budget) * 100)) : 0;
  return {
    monthKey,
    income: parseNumber(income),
    expense: parseNumber(expense),
    balance: parseNumber(balance),
    budget,
    budgetLeft: parseNumber(budget - expense),
    budgetUsed,
    count: records.length,
  };
}

function groupByDate(records) {
  const map = {};
  records.forEach((record) => {
    if (!map[record.date]) {
      map[record.date] = {
        date: record.date,
        income: 0,
        expense: 0,
        records: [],
      };
    }
    map[record.date][record.type] += parseNumber(record.amount);
    map[record.date].records.push(record);
  });
  return Object.keys(map)
    .sort((a, b) => (a > b ? -1 : 1))
    .map((date) => ({
      ...map[date],
      income: parseNumber(map[date].income),
      expense: parseNumber(map[date].expense),
    }));
}

function getCategoryMeta(type, category) {
  const categories = type === 'income' ? incomeCategories : expenseCategories;
  return categories.find((item) => item.name === category) || categories[categories.length - 1];
}

function getCategoryStats(monthKey = getMonthKey()) {
  const records = getMonthlyRecords(monthKey).filter((record) => record.type === 'expense');
  const total = sumByType(records, 'expense');
  const map = {};
  records.forEach((record) => {
    const meta = getCategoryMeta('expense', record.category);
    if (!map[record.category]) {
      map[record.category] = {
        name: record.category,
        icon: meta.icon,
        color: meta.color,
        bgColor: meta.bgColor,
        amount: 0,
        percent: 0,
      };
    }
    map[record.category].amount += parseNumber(record.amount);
  });
  return Object.keys(map)
    .map((name) => ({
      ...map[name],
      amount: parseNumber(map[name].amount),
      percent: total > 0 ? Math.round((map[name].amount / total) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

function ensureSeedData() {
  const hasInitialized = wx.getStorageSync('QING_LEDGER_INITIALIZED');
  if (hasInitialized) {
    return;
  }
  const today = new Date();
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const records = [
    { id: 'seed_1', type: 'expense', category: '餐饮', amount: 36.8, note: '午餐', date: formatDate(today), createdAt: Date.now() - 3000 },
    { id: 'seed_2', type: 'expense', category: '交通', amount: 12, note: '地铁', date: formatDate(today), createdAt: Date.now() - 2000 },
    { id: 'seed_3', type: 'income', category: '工资', amount: 6800, note: '本月工资', date: formatDate(yesterday), createdAt: Date.now() - 1000 },
  ];
  saveRecords(records);
  saveBudget(3000);
  wx.setStorageSync('QING_LEDGER_INITIALIZED', true);
}

module.exports = {
  expenseCategories,
  incomeCategories,
  formatDate,
  getMonthKey,
  parseNumber,
  getRecords,
  addRecord,
  deleteRecord,
  clearRecords,
  getBudget,
  saveBudget,
  getProfile,
  saveProfile,
  getMonthlyRecords,
  getMonthlySummary,
  groupByDate,
  getCategoryMeta,
  getCategoryStats,
  ensureSeedData,
};
