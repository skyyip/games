// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9b38f9c2cf06.js');self.addEventListener('install',()=>self.skipWaiting());