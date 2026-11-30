// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-517a5985aa4e.js');self.addEventListener('install',()=>self.skipWaiting());