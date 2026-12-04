// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-6b7e0591fed6.js');self.addEventListener('install',()=>self.skipWaiting());