// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7e073eef11e9.js');self.addEventListener('install',()=>self.skipWaiting());