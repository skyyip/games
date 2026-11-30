// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1d1c8b612d04.js');self.addEventListener('install',()=>self.skipWaiting());