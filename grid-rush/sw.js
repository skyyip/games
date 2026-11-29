// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-35c6a306359e.js');self.addEventListener('install',()=>self.skipWaiting());