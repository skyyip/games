// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4b6853ac4928.js');self.addEventListener('install',()=>self.skipWaiting());