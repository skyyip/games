// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9cc7df2d6c02.js');self.addEventListener('install',()=>self.skipWaiting());