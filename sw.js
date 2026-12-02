// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-40d837ad4d53.js');self.addEventListener('install',()=>self.skipWaiting());