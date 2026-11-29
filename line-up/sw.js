// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-46e2458285c5.js');self.addEventListener('install',()=>self.skipWaiting());