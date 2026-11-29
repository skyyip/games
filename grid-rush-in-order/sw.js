// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1daf6af9c61d.js');self.addEventListener('install',()=>self.skipWaiting());