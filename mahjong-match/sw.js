// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-6992023cfbba.js');self.addEventListener('install',()=>self.skipWaiting());