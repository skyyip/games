// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9be30b14c8c2.js');self.addEventListener('install',()=>self.skipWaiting());