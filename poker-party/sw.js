// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-914624d5b842.js');self.addEventListener('install',()=>self.skipWaiting());