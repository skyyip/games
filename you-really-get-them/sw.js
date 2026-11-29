// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-bb3251b0d8e2.js');self.addEventListener('install',()=>self.skipWaiting());