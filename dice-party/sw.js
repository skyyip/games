// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2422c6a1fcd0.js');self.addEventListener('install',()=>self.skipWaiting());