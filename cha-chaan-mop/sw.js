// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-17c5ca3a07f7.js');self.addEventListener('install',()=>self.skipWaiting());