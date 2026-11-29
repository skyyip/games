// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f30ded16f59c.js');self.addEventListener('install',()=>self.skipWaiting());