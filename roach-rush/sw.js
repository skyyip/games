// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7c23ee899872.js');self.addEventListener('install',()=>self.skipWaiting());