// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-6e8fb9e9aedc.js');self.addEventListener('install',()=>self.skipWaiting());