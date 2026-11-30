// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-519bcf93a02a.js');self.addEventListener('install',()=>self.skipWaiting());