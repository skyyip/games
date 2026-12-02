// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-95ee585d3792.js');self.addEventListener('install',()=>self.skipWaiting());