// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8eadcd380dee.js');self.addEventListener('install',()=>self.skipWaiting());