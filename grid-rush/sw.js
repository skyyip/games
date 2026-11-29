// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2537f51dfc14.js');self.addEventListener('install',()=>self.skipWaiting());