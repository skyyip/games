// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-742283331461.js');self.addEventListener('install',()=>self.skipWaiting());