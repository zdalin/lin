const {
  addRecord,
  expenseCategories,
  formatDate,
  incomeCategories,
  parseNumber,
} = require('../../utils/store');

Page({
  data: {
    type: 'expense',
    amount: '',
    category: '餐饮',
    categories: expenseCategories,
    date: formatDate(),
    today: formatDate(),
    note: '',
  },

  onShow() {
    const today = formatDate();
    this.setData({ today, date: this.data.date || today });
  },

  switchType(event) {
    const { type } = event.currentTarget.dataset;
    const categories = type === 'income' ? incomeCategories : expenseCategories;
    this.setData({
      type,
      categories,
      category: categories[0].name,
    });
  },

  onAmountInput(event) {
    this.setData({ amount: event.detail.value });
  },

  selectCategory(event) {
    this.setData({ category: event.currentTarget.dataset.name });
  },

  onDateChange(event) {
    this.setData({ date: event.detail.value });
  },

  onNoteInput(event) {
    this.setData({ note: event.detail.value });
  },

  saveRecord() {
    const amount = parseNumber(this.data.amount);
    if (!amount || amount <= 0) {
      wx.showToast({ title: '请输入金额', icon: 'none' });
      return;
    }
    addRecord({
      type: this.data.type,
      category: this.data.category,
      amount,
      date: this.data.date,
      note: this.data.note.trim(),
    });
    wx.showToast({ title: '已保存', icon: 'success' });
    this.setData({ amount: '', note: '' });
    setTimeout(() => {
      wx.switchTab({ url: '/pages/dashboard/dashboard' });
    }, 450);
  },
});
