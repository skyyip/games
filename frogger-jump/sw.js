// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-509b5ba26722.js');self.addEventListener('install',()=>self.skipWaiting());