// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-d6a396c67ca2.js');self.addEventListener('install',()=>self.skipWaiting());