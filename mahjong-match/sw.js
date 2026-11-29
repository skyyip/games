// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-26b927e223a2.js');self.addEventListener('install',()=>self.skipWaiting());