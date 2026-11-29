// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-31550c86fb26.js');self.addEventListener('install',()=>self.skipWaiting());