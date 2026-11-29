// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9d37c32fa4e2.js');self.addEventListener('install',()=>self.skipWaiting());