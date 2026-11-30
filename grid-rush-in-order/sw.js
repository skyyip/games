// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-12d091a8d6f3.js');self.addEventListener('install',()=>self.skipWaiting());