// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f6f3787b1041.js');self.addEventListener('install',()=>self.skipWaiting());