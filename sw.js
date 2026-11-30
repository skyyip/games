// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8ce1b400a31d.js');self.addEventListener('install',()=>self.skipWaiting());