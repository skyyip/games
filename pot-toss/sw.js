// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-d1a23cfa31c6.js');self.addEventListener('install',()=>self.skipWaiting());