// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-d5fae11576bf.js');self.addEventListener('install',()=>self.skipWaiting());