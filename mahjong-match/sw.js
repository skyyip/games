// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ddb37903c2b6.js');self.addEventListener('install',()=>self.skipWaiting());