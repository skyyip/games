// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2dfb49bdc965.js');self.addEventListener('install',()=>self.skipWaiting());