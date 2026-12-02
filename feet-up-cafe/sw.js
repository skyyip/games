// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-04ee1261edd0.js');self.addEventListener('install',()=>self.skipWaiting());