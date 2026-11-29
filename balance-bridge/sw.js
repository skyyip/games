// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5e107a3c5d51.js');self.addEventListener('install',()=>self.skipWaiting());