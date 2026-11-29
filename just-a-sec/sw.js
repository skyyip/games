// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8a7530d61f41.js');self.addEventListener('install',()=>self.skipWaiting());