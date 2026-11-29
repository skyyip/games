// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2a1bc77f46b7.js');self.addEventListener('install',()=>self.skipWaiting());