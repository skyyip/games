// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-418caf481a40.js');self.addEventListener('install',()=>self.skipWaiting());