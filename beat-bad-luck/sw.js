// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9c4003110576.js');self.addEventListener('install',()=>self.skipWaiting());