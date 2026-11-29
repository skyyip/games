// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-af4648ede94f.js');self.addEventListener('install',()=>self.skipWaiting());