// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-81983a348dd7.js');self.addEventListener('install',()=>self.skipWaiting());