// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-0030c9566c8d.js');self.addEventListener('install',()=>self.skipWaiting());