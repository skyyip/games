// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-24b4a9ea7083.js');self.addEventListener('install',()=>self.skipWaiting());