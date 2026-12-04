// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-98385685ddf1.js');self.addEventListener('install',()=>self.skipWaiting());