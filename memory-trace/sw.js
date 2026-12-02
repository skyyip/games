// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-210844cd49c8.js');self.addEventListener('install',()=>self.skipWaiting());