// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8c353cf75fe4.js');self.addEventListener('install',()=>self.skipWaiting());