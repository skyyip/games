// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ff9e8073269a.js');self.addEventListener('install',()=>self.skipWaiting());