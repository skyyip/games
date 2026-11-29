// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2b5e23fe1c1f.js');self.addEventListener('install',()=>self.skipWaiting());