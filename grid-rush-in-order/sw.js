// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4066681164bf.js');self.addEventListener('install',()=>self.skipWaiting());