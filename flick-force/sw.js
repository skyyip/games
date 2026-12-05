// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-541f518a0ae7.js');self.addEventListener('install',()=>self.skipWaiting());