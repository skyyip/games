// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-bf90a7fb68cb.js');self.addEventListener('install',()=>self.skipWaiting());