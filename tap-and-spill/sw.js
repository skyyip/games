// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5c8b1e7bf03a.js');self.addEventListener('install',()=>self.skipWaiting());