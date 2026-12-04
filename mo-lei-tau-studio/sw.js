// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-eac1a608c7a2.js');self.addEventListener('install',()=>self.skipWaiting());