// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-d64941b4e7f5.js');self.addEventListener('install',()=>self.skipWaiting());