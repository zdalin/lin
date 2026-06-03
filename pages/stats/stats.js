const {
  getCategoryStats,
  getMonthKey,
  getMonthlySummary,
} = require('../../utils/store');

Page({
  data: {
    monthKey: getMonthKey(),
    currentMonth: getMonthKey(),
    summary: {},
    categoryStats: [],
    tipTitle: '稳健消费',
    tipContent: '继续保持记录习惯，月底复盘会更清晰。',
  },

  onShow() {
    this.refresh(this.data.monthKey);
  },

  onMonthChange(event) {
    this.refresh(event.detail.value);
  },

  refresh(monthKey) {
    const summary = getMonthlySummary(monthKey);
    const categoryStats = getCategoryStats(monthKey);
    let tipTitle = '稳健消费';
    let tipContent = '继续保持记录习惯，月底复盘会更清晰。';

    if (summary.budgetUsed >= 100) {
      tipTitle = '预算已超支';
      tipContent = '建议暂停非必要开销，并检查高占比分类。';
    } else if (summary.budgetUsed >= 80) {
      tipTitle = '预算接近上限';
      tipContent = '本月预算已使用较多，接下来可以优先控制弹性消费。';
    } else if (summary.count === 0) {
      tipTitle = '开始记录第一笔';
      tipContent = '每天只需十秒记账，统计页会自动生成消费结构。';
    }

    this.setData({
      monthKey,
      currentMonth: getMonthKey(),
      summary,
      categoryStats,
      tipTitle,
      tipContent,
    });
  },
});
