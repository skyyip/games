// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5c4f990dcec3.js');self.addEventListener('install',()=>self.skipWaiting());