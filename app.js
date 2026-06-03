App({
  globalData: {
    appName: '清账本',
  },

  onLaunch() {
    const { ensureSeedData } = require('./utils/store');
    ensureSeedData();
  },
});
