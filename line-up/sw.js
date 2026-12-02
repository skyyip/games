// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5154101f3c5a.js');self.addEventListener('install',()=>self.skipWaiting());