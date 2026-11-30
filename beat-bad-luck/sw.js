// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-084b683cdc20.js');self.addEventListener('install',()=>self.skipWaiting());