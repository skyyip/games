// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-39b37d1448cd.js');self.addEventListener('install',()=>self.skipWaiting());