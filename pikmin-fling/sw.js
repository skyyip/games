// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7d4f80510ea8.js');self.addEventListener('install',()=>self.skipWaiting());