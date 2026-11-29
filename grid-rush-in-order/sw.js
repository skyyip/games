// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2c3df94b01f8.js');self.addEventListener('install',()=>self.skipWaiting());