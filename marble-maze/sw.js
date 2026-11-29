// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-d827c193d018.js');self.addEventListener('install',()=>self.skipWaiting());