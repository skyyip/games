// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4675bd4ab5bb.js');self.addEventListener('install',()=>self.skipWaiting());