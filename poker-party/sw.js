// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-6cd95ea07207.js');self.addEventListener('install',()=>self.skipWaiting());