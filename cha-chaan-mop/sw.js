// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-db2b264cd8b4.js');self.addEventListener('install',()=>self.skipWaiting());