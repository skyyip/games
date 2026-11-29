// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1747c272d0b5.js');self.addEventListener('install',()=>self.skipWaiting());