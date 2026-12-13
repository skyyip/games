// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ea1b982aae6e.js');self.addEventListener('install',()=>self.skipWaiting());