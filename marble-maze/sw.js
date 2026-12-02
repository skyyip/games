// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-68c9dda08b45.js');self.addEventListener('install',()=>self.skipWaiting());