// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1f2d8ed128b8.js');self.addEventListener('install',()=>self.skipWaiting());