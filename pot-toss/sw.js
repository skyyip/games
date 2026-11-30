// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4602c0419e14.js');self.addEventListener('install',()=>self.skipWaiting());