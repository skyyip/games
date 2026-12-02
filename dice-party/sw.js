// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-e10dfb899892.js');self.addEventListener('install',()=>self.skipWaiting());