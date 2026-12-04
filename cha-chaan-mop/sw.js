// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-930cfcf67636.js');self.addEventListener('install',()=>self.skipWaiting());