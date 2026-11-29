// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-cf9da26a8905.js');self.addEventListener('install',()=>self.skipWaiting());