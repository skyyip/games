// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-b119607b7f49.js');self.addEventListener('install',()=>self.skipWaiting());