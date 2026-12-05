// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-86378cc954e8.js');self.addEventListener('install',()=>self.skipWaiting());