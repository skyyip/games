// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-31f971b44c87.js');self.addEventListener('install',()=>self.skipWaiting());