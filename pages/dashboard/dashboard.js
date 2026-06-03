const {
  deleteRecord,
  getCategoryMeta,
  getMonthKey,
  getMonthlyRecords,
  getMonthlySummary,
  groupByDate,
} = require('../../utils/store');

Page({
  data: {
    summary: {},
    groups: [],
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const monthKey = getMonthKey();
    const groups = groupByDate(getMonthlyRecords(monthKey)).map((group) => ({
      ...group,
      records: group.records.map((record) => ({
        ...record,
        ...getCategoryMeta(record.type, record.category),
        sign: record.type === 'income' ? '+' : '-',
        amountClass: record.type === 'income' ? 'amount-income' : 'amount-expense',
      })),
    }));
    this.setData({
      summary: getMonthlySummary(monthKey),
      groups,
    });
  },

  goRecord() {
    wx.switchTab({ url: '/pages/record/record' });
  },

  confirmDelete(event) {
    const { id } = event.currentTarget.dataset;
    wx.showModal({
      title: '删除这笔账单？',
      content: '删除后无法恢复',
      confirmText: '删除',
      confirmColor: '#ef4444',
      success: (res) => {
        if (res.confirm) {
          deleteRecord(id);
          this.refresh();
          wx.showToast({ title: '已删除', icon: 'success' });
        }
      },
    });
  },
});
