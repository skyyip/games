// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-625453f5d0e3.js');self.addEventListener('install',()=>self.skipWaiting());