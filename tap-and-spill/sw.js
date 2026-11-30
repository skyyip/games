// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-782dc7bf9ae5.js');self.addEventListener('install',()=>self.skipWaiting());