// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-099fe2caba62.js');self.addEventListener('install',()=>self.skipWaiting());