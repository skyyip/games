// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2994101e7bb9.js');self.addEventListener('install',()=>self.skipWaiting());