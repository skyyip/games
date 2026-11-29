// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1718ffaca0dc.js');self.addEventListener('install',()=>self.skipWaiting());