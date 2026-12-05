// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3fe2a65e7fc1.js');self.addEventListener('install',()=>self.skipWaiting());