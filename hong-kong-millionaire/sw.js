// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1d660fd0ae21.js');self.addEventListener('install',()=>self.skipWaiting());