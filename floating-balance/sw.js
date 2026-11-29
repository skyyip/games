// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-d34b5e61aa90.js');self.addEventListener('install',()=>self.skipWaiting());