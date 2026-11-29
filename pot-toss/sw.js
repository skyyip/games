// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-13d7bd3a3fa6.js');self.addEventListener('install',()=>self.skipWaiting());