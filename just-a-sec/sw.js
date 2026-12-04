// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-fa323e762018.js');self.addEventListener('install',()=>self.skipWaiting());