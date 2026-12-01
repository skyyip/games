// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-77c22196d07e.js');self.addEventListener('install',()=>self.skipWaiting());