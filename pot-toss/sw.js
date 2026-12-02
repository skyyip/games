// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f307790e054b.js');self.addEventListener('install',()=>self.skipWaiting());