// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-89bc53622362.js');self.addEventListener('install',()=>self.skipWaiting());