// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-476fff7db20f.js');self.addEventListener('install',()=>self.skipWaiting());