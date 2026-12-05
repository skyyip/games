// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-e2b6bb58fb86.js');self.addEventListener('install',()=>self.skipWaiting());