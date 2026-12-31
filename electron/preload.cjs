const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('skillproofDesktop', {
  platform: process.platform,
  appName: 'SkillProof AI',
  author: 'Samad AI Solutions',
});
