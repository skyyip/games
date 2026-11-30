// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-e2d8ca3561ac.js');self.addEventListener('install',()=>self.skipWaiting());