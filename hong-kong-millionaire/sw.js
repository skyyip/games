// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3469fb869d05.js');self.addEventListener('install',()=>self.skipWaiting());