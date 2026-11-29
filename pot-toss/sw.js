// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-bb1aed88a2b1.js');self.addEventListener('install',()=>self.skipWaiting());