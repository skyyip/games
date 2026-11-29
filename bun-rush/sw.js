// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-71679b3dd26b.js');self.addEventListener('install',()=>self.skipWaiting());