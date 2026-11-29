// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-89cc7d6c531b.js');self.addEventListener('install',()=>self.skipWaiting());