// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-14c10f9d0504.js');self.addEventListener('install',()=>self.skipWaiting());