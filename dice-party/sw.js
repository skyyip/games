// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5de6417a58e2.js');self.addEventListener('install',()=>self.skipWaiting());