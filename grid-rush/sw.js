// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8b2b1ef4561e.js');self.addEventListener('install',()=>self.skipWaiting());