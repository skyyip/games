// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1ce0c65aea0c.js');self.addEventListener('install',()=>self.skipWaiting());