// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-27eb95b1a3f6.js');self.addEventListener('install',()=>self.skipWaiting());