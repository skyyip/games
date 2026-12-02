// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-53e98d0c4a60.js');self.addEventListener('install',()=>self.skipWaiting());