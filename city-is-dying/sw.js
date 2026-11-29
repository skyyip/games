// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-57a3d8ce75f7.js');self.addEventListener('install',()=>self.skipWaiting());