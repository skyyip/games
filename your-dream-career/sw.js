// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3747f01ad3a5.js');self.addEventListener('install',()=>self.skipWaiting());