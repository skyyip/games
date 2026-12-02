// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ff5e8055394a.js');self.addEventListener('install',()=>self.skipWaiting());