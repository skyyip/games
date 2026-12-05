// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-0016217a95d8.js');self.addEventListener('install',()=>self.skipWaiting());