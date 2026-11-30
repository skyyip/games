// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-04325ccfbf0c.js');self.addEventListener('install',()=>self.skipWaiting());