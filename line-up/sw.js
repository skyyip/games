// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1c827d69f77d.js');self.addEventListener('install',()=>self.skipWaiting());