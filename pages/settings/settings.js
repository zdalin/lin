const {
  clearRecords,
  getBudget,
  getProfile,
  parseNumber,
  saveBudget,
} = require('../../utils/store');

Page({
  data: {
    profile: {},
    budget: 3000,
  },

  onShow() {
    this.setData({
      profile: getProfile(),
      budget: getBudget(),
    });
  },

  onBudgetInput(event) {
    this.setData({ budget: event.detail.value });
  },

  saveBudget() {
    const budget = parseNumber(this.data.budget);
    saveBudget(budget);
    this.setData({ budget });
    wx.showToast({ title: '预算已保存', icon: 'success' });
  },

  confirmClear() {
    wx.showModal({
      title: '清空所有账单？',
      content: '此操作会删除本机所有记账数据，无法恢复。',
      confirmText: '清空',
      confirmColor: '#ef4444',
      success: (res) => {
        if (res.confirm) {
          clearRecords();
          wx.showToast({ title: '已清空', icon: 'success' });
        }
      },
    });
  },
});
