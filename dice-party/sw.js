// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2fbaf3e389eb.js');self.addEventListener('install',()=>self.skipWaiting());