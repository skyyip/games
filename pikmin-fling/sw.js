// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-b26a02aa785a.js');self.addEventListener('install',()=>self.skipWaiting());