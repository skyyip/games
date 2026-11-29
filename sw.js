// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7f76fe540bea.js');self.addEventListener('install',()=>self.skipWaiting());