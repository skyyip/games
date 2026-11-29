// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-dd571ddf5e1d.js');self.addEventListener('install',()=>self.skipWaiting());