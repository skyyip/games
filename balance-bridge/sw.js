// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-58b2acdc34c5.js');self.addEventListener('install',()=>self.skipWaiting());