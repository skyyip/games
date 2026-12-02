// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-71912249b84b.js');self.addEventListener('install',()=>self.skipWaiting());