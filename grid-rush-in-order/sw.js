// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-277034de93b8.js');self.addEventListener('install',()=>self.skipWaiting());