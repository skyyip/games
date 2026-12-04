// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-82ac945f180d.js');self.addEventListener('install',()=>self.skipWaiting());