// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-dfd68802eb1b.js');self.addEventListener('install',()=>self.skipWaiting());