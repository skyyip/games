// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-730986e6eac2.js');self.addEventListener('install',()=>self.skipWaiting());