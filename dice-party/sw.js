// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f0057212b90a.js');self.addEventListener('install',()=>self.skipWaiting());