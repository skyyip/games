// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2cef44e7b915.js');self.addEventListener('install',()=>self.skipWaiting());