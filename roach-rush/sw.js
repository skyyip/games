// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-593fb9a41027.js');self.addEventListener('install',()=>self.skipWaiting());