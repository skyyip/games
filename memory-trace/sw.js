// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-54d6811094c2.js');self.addEventListener('install',()=>self.skipWaiting());