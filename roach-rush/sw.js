// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-854dd42b5e85.js');self.addEventListener('install',()=>self.skipWaiting());