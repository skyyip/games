// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-015dd8a4ea3b.js');self.addEventListener('install',()=>self.skipWaiting());