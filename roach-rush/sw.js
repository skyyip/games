// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f29ed10f8ad5.js');self.addEventListener('install',()=>self.skipWaiting());