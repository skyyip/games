// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-549486cd60ad.js');self.addEventListener('install',()=>self.skipWaiting());