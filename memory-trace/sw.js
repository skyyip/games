// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-15af4c9ffc17.js');self.addEventListener('install',()=>self.skipWaiting());