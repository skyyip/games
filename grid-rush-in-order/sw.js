// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4eab39511f0e.js');self.addEventListener('install',()=>self.skipWaiting());