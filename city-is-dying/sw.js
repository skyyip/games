// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2c47fa68da37.js');self.addEventListener('install',()=>self.skipWaiting());