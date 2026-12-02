// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f438d7b90d4a.js');self.addEventListener('install',()=>self.skipWaiting());