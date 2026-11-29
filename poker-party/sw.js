// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7757f7cbe8b1.js');self.addEventListener('install',()=>self.skipWaiting());