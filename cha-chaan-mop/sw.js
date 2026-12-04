// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-72ba25fb46ef.js');self.addEventListener('install',()=>self.skipWaiting());