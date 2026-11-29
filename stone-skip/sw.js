// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5c2f5c6d0be5.js');self.addEventListener('install',()=>self.skipWaiting());