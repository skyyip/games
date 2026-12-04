// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-0008e63220a8.js');self.addEventListener('install',()=>self.skipWaiting());