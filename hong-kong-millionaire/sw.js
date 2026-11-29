// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f7176721396a.js');self.addEventListener('install',()=>self.skipWaiting());