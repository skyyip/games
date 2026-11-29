// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-08f8b01b663f.js');self.addEventListener('install',()=>self.skipWaiting());