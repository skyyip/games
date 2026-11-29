// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-48e065c55fff.js');self.addEventListener('install',()=>self.skipWaiting());