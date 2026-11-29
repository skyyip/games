// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-b46a68c2292b.js');self.addEventListener('install',()=>self.skipWaiting());