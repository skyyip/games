// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-479f2e7975be.js');self.addEventListener('install',()=>self.skipWaiting());