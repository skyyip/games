// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-089008285555.js');self.addEventListener('install',()=>self.skipWaiting());